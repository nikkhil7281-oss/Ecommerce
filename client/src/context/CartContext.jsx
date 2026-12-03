import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const GUEST_CART_KEY = 'atelier_guest_cart';
const FREE_SHIPPING_THRESHOLD = 2999;
const STANDARD_SHIPPING_FEE = 149;
const TAX_RATE = 0.18;

const CartContext = createContext(null);

function roundMoney(val) {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

function buildGuestCartState(items) {
  const clean = items.filter((entry) => entry?.product && entry.quantity > 0);
  const itemsPrice = roundMoney(
    clean.reduce((sum, entry) => sum + Number(entry.product.price) * entry.quantity, 0)
  );
  const shippingPrice =
    itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const taxPrice = roundMoney(itemsPrice * TAX_RATE);
  const totalPrice = roundMoney(itemsPrice + shippingPrice + taxPrice);
  const itemCount = clean.reduce((sum, entry) => sum + entry.quantity, 0);

  return {
    items: clean,
    itemCount,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  };
}

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(() => buildGuestCartState(readGuestCart()));
  const [cartLoading, setCartLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(buildGuestCartState(readGuestCart()));
      return;
    }

    setCartLoading(true);
    try {
      const guestItems = readGuestCart();
      let data;
      if (guestItems.length > 0) {
        data = await apiRequest('/cart/sync', {
          method: 'POST',
          body: JSON.stringify({
            items: guestItems.map((i) => ({
              productId: i.product._id,
              quantity: i.quantity
            }))
          })
        });
        localStorage.removeItem(GUEST_CART_KEY);
      } else {
        data = await apiRequest('/cart');
      }
      setCart(data.cart);
    } catch {
      // keep current state on transient failure
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, refreshCart]);

  const addToCart = async (product, quantity = 1) => {
    if (product.countInStock <= 0) {
      showToast(`${product.name} is out of stock`, 'error');
      return;
    }

    if (!isAuthenticated) {
      const existingItems = readGuestCart();
      const idx = existingItems.findIndex((i) => i.product._id === product._id);
      const nextQty = (idx >= 0 ? existingItems[idx].quantity : 0) + quantity;
      if (nextQty > product.countInStock) {
        showToast(`Only ${product.countInStock} unit(s) available`, 'error');
        return;
      }
      if (idx >= 0) {
        existingItems[idx].quantity = nextQty;
      } else {
        existingItems.push({ product, quantity });
      }
      writeGuestCart(existingItems);
      setCart(buildGuestCartState(existingItems));
      showToast(`Added ${product.name} to cart`);
      return;
    }

    const data = await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId: product._id, quantity, mode: 'add' })
    });
    setCart(data.cart);
    showToast(`Added ${product.name} to cart`);
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      return removeFromCart(productId);
    }

    if (!isAuthenticated) {
      const existingItems = readGuestCart();
      const idx = existingItems.findIndex((i) => i.product._id === productId);
      if (idx === -1) return;
      const maxStock = existingItems[idx].product.countInStock;
      if (quantity > maxStock) {
        showToast(`Only ${maxStock} unit(s) available`, 'error');
        return;
      }
      existingItems[idx].quantity = quantity;
      writeGuestCart(existingItems);
      setCart(buildGuestCartState(existingItems));
      return;
    }

    const data = await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, mode: 'set' })
    });
    setCart(data.cart);
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) {
      const filtered = readGuestCart().filter((i) => i.product._id !== productId);
      writeGuestCart(filtered);
      setCart(buildGuestCartState(filtered));
      showToast('Item removed from cart');
      return;
    }

    const data = await apiRequest(`/cart/${productId}`, { method: 'DELETE' });
    setCart(data.cart);
    showToast('Item removed from cart');
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart(buildGuestCartState([]));
      return;
    }

    const data = await apiRequest('/cart', { method: 'DELETE' });
    setCart(data.cart);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        toast,
        showToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}

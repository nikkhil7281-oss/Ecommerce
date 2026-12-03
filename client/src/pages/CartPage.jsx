import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

export default function CartPage() {
  const { cart, cartLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Shopping Cart</h1>
        <p>
          {cart.itemCount > 0
            ? `${cart.itemCount} item${cart.itemCount === 1 ? '' : 's'} ready for checkout`
            : 'Your shopping cart is currently empty'}
        </p>
      </div>

      {cartLoading ? (
        <p>Syncing cart...</p>
      ) : cart.items.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: '3.5rem' }}>
          <h2>Nothing in your cart yet</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
            Explore our catalog and add items to get started.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="card-box">
            {cart.items.map(({ product, quantity }) => (
              <div key={product._id} className="cart-item-row">
                <Link to={`/product/${product.slug}`}>
                  <img src={product.image} alt={product.name} className="cart-item-img" />
                </Link>

                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                    {product.brand}
                  </div>
                  <Link to={`/product/${product.slug}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                    {product.name}
                  </Link>
                  <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                    {formatINR(product.price)} each
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                  <div className="qty-selector">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product._id, quantity - 1)}
                      aria-label={`Decrease ${product.name} quantity`}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                      disabled={quantity >= product.countInStock}
                      aria-label={`Increase ${product.name} quantity`}
                    >
                      +
                    </button>
                  </div>

                  <strong style={{ minWidth: '84px', textAlign: 'right' }}>
                    {formatINR(product.price * quantity)}
                  </strong>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeFromCart(product._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
              <Link to="/" className="btn btn-outline btn-sm">
                Continue Shopping
              </Link>
              <button type="button" className="btn btn-danger-outline btn-sm" onClick={clearCart}>
                Clear Cart
              </button>
            </div>
          </div>

          <aside className="card-box">
            <h2 style={{ marginTop: 0 }}>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(cart.itemsPrice)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{cart.shippingPrice === 0 ? 'FREE' : formatINR(cart.shippingPrice)}</span>
            </div>
            <div className="summary-row">
              <span>Estimated GST (18%)</span>
              <span>{formatINR(cart.taxPrice)}</span>
            </div>

            {cart.itemsPrice < 2999 && (
              <p style={{ fontSize: '0.83rem', color: 'var(--sage)', margin: '0.5rem 0 0' }}>
                Add {formatINR(2999 - cart.itemsPrice)} more for free shipping.
              </p>
            )}

            <div className="summary-row summary-total">
              <span>Total</span>
              <span>{formatINR(cart.totalPrice)}</span>
            </div>

            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%', marginTop: '0.75rem' }}
              onClick={handleCheckout}
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

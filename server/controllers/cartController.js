import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { calculateOrderTotals } from '../utils/pricing.js';

async function loadPopulatedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'name slug price originalPrice image brand category countInStock'
  );

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Prune any items whose referenced product no longer exists
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity
    }));
    await cart.save();
    cart = await Cart.findById(cart._id).populate(
      'items.product',
      'name slug price originalPrice image brand category countInStock'
    );
  }

  return formatCartResponse(cart);
}

function formatCartResponse(cart) {
  const items = cart.items
    .filter((entry) => entry.product)
    .map((entry) => ({
      product: entry.product,
      quantity: entry.quantity
    }));

  const totals = calculateOrderTotals(
    items.map((entry) => ({
      price: entry.product.price,
      quantity: entry.quantity
    }))
  );

  const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);

  return {
    items,
    itemCount,
    ...totals
  };
}

export async function getCart(req, res, next) {
  try {
    const cart = await loadPopulatedCart(req.user._id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
}

export async function upsertCartItem(req, res, next) {
  try {
    const { productId, quantity = 1, mode = 'add' } = req.body;
    const qty = Number(quantity);

    if (!productId || !Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error('A valid productId and positive integer quantity are required.');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    if (product.countInStock <= 0) {
      res.status(400);
      throw new Error(`${product.name} is currently out of stock.`);
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existing = cart.items.find((i) => i.product.toString() === productId);
    const nextQty = mode === 'set' ? qty : (existing ? existing.quantity : 0) + qty;

    if (nextQty > product.countInStock) {
      res.status(400);
      throw new Error(`Only ${product.countInStock} unit(s) of ${product.name} available.`);
    }

    if (existing) {
      existing.quantity = nextQty;
    } else {
      cart.items.push({ product: productId, quantity: nextQty });
    }

    await cart.save();
    const formatted = await loadPopulatedCart(req.user._id);
    res.json({ cart: formatted });
  } catch (err) {
    next(err);
  }
}

export async function syncCart(req, res, next) {
  try {
    const incomingItems = Array.isArray(req.body.items) ? req.body.items : [];
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const incoming of incomingItems) {
      const productId = incoming.productId || incoming.product?._id || incoming.product;
      const qty = Number(incoming.quantity);
      if (!productId || !Number.isInteger(qty) || qty < 1) continue;

      const product = await Product.findById(productId);
      if (!product || product.countInStock <= 0) continue;

      const existing = cart.items.find((i) => i.product.toString() === String(productId));
      const mergedQty = Math.min(
        product.countInStock,
        (existing ? existing.quantity : 0) + qty
      );

      if (existing) {
        existing.quantity = mergedQty;
      } else {
        cart.items.push({ product: product._id, quantity: mergedQty });
      }
    }

    await cart.save();
    const formatted = await loadPopulatedCart(req.user._id);
    res.json({ cart: formatted });
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ cart: await loadPopulatedCart(req.user._id) });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();

    const formatted = await loadPopulatedCart(req.user._id);
    res.json({ cart: formatted });
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req, res, next) {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true }
    );
    const formatted = await loadPopulatedCart(req.user._id);
    res.json({ cart: formatted });
  } catch (err) {
    next(err);
  }
}

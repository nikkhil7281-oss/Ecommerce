import crypto from 'node:crypto';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { calculateOrderTotals } from '../utils/pricing.js';

function createOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${datePart}-${randomPart}`;
}

function validateShippingAddress(address) {
  const requiredFields = ['fullName', 'phone', 'street', 'city', 'state', 'postalCode', 'country'];
  if (!address || typeof address !== 'object') {
    return 'Shipping address is required.';
  }
  for (const field of requiredFields) {
    if (!String(address[field] || '').trim()) {
      return `Shipping address field "${field}" is required.`;
    }
  }
  return null;
}

export async function createOrder(req, res, next) {
  const decremented = [];
  try {
    const { shippingAddress, paymentMethod, items: requestedItems, saveAddress } = req.body;

    const addressError = validateShippingAddress(shippingAddress);
    if (addressError) {
      res.status(400);
      throw new Error(addressError);
    }

    if (!['Card', 'UPI', 'Cash on Delivery'].includes(paymentMethod)) {
      res.status(400);
      throw new Error('Please choose a valid payment method (Card, UPI, or Cash on Delivery).');
    }

    // Load items either from request payload or user's saved MongoDB cart
    let sourceItems = [];
    if (Array.isArray(requestedItems) && requestedItems.length > 0) {
      sourceItems = requestedItems.map((i) => ({
        productId: String(i.productId || i.product?._id || i.product || ''),
        quantity: Number(i.quantity)
      }));
    } else {
      const cart = await Cart.findOne({ user: req.user._id });
      if (cart && cart.items.length > 0) {
        sourceItems = cart.items.map((i) => ({
          productId: i.product.toString(),
          quantity: i.quantity
        }));
      }
    }

    if (sourceItems.length === 0) {
      res.status(400);
      throw new Error('Cannot place an order with an empty cart.');
    }

    // Deduplicate product quantities before atomic stock decrement
    const mergedMap = new Map();
    for (const item of sourceItems) {
      if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
        res.status(400);
        throw new Error('Invalid order item or quantity.');
      }
      mergedMap.set(item.productId, (mergedMap.get(item.productId) || 0) + item.quantity);
    }

    const verifiedItems = [];
    for (const [productId, quantity] of mergedMap.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, countInStock: { $gte: quantity } },
        { $inc: { countInStock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const existing = await Product.findById(productId);
        res.status(400);
        if (!existing) {
          throw new Error('One of the products in your cart is no longer available.');
        }
        throw new Error(
          `Insufficient stock for ${existing.name}. Only ${existing.countInStock} remaining.`
        );
      }

      decremented.push({ productId: updatedProduct._id, quantity });
      verifiedItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.image,
        price: updatedProduct.price,
        quantity
      });
    }

    const totals = calculateOrderTotals(verifiedItems);
    const isInstantPaid = paymentMethod !== 'Cash on Delivery';

    const order = await Order.create({
      orderNumber: createOrderNumber(),
      user: req.user._id,
      orderItems: verifiedItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country.trim()
      },
      paymentMethod,
      paymentStatus: isInstantPaid ? 'Paid' : 'Pending',
      paidAt: isInstantPaid ? new Date() : null,
      ...totals,
      status: 'Processing'
    });

    // Clear user's cart after order creation
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true }
    );

    if (saveAddress) {
      await User.findByIdAndUpdate(req.user._id, {
        $set: { defaultAddress: order.shippingAddress }
      });
    }

    res.status(201).json({ order });
  } catch (err) {
    // Roll back any inventory decremented prior to the failure
    for (const entry of decremented) {
      await Product.findByIdAndUpdate(entry.productId, {
        $inc: { countInStock: entry.quantity }
      });
    }
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You do not have permission to view this order.');
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    const isOwner = order.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to cancel this order.');
    }

    if (!['Pending', 'Processing'].includes(order.status)) {
      res.status(400);
      throw new Error(`Order cannot be cancelled once it is ${order.status}.`);
    }

    order.status = 'Cancelled';
    await order.save();

    // Restore stock for cancelled order items
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { countInStock: item.quantity }
      });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

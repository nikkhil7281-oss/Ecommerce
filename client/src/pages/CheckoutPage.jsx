import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart, showToast } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [saveAddress, setSaveAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const saved = user.defaultAddress || {};
      setShippingAddress((prev) => ({
        ...prev,
        fullName: saved.fullName || user.name || '',
        phone: saved.phone || '',
        street: saved.street || '',
        city: saved.city || '',
        state: saved.state || '',
        postalCode: saved.postalCode || '',
        country: saved.country || 'India'
      }));
    }
  }, [user]);

  const handleField = (field) => (e) => {
    setShippingAddress((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress,
          paymentMethod,
          saveAddress
        })
      });
      await refreshCart();
      showToast('Order placed successfully!');
      navigate(`/orders/${data.order._id}/confirmation`, { state: { order: data.order } });
    } catch (err) {
      setError(err.message || 'Could not place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Add items before proceeding to checkout.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Checkout</h1>
        <p>Enter your shipping details and confirm payment method</p>
      </div>

      <form className="two-col-layout" onSubmit={handlePlaceOrder}>
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Shipping Address</h2>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                required
                value={shippingAddress.fullName}
                onChange={handleField('fullName')}
                placeholder="Alex Morgan"
              />
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                required
                value={shippingAddress.phone}
                onChange={handleField('phone')}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="form-field full">
              <label htmlFor="street">Street Address</label>
              <input
                id="street"
                required
                value={shippingAddress.street}
                onChange={handleField('street')}
                placeholder="42 Indiranagar 100 Feet Road"
              />
            </div>

            <div className="form-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                required
                value={shippingAddress.city}
                onChange={handleField('city')}
                placeholder="Bengaluru"
              />
            </div>

            <div className="form-field">
              <label htmlFor="state">State / Province</label>
              <input
                id="state"
                required
                value={shippingAddress.state}
                onChange={handleField('state')}
                placeholder="Karnataka"
              />
            </div>

            <div className="form-field">
              <label htmlFor="postalCode">PIN / Postal Code</label>
              <input
                id="postalCode"
                required
                value={shippingAddress.postalCode}
                onChange={handleField('postalCode')}
                placeholder="560038"
              />
            </div>

            <div className="form-field">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                required
                value={shippingAddress.country}
                onChange={handleField('country')}
                placeholder="India"
              />
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={saveAddress}
              onChange={(e) => setSaveAddress(e.target.checked)}
            />
            Save as my default shipping address
          </label>

          <h2 style={{ marginTop: 0 }}>Payment Method</h2>
          <div className="payment-options">
            {['Card', 'UPI', 'Cash on Delivery'].map((method) => (
              <button
                key={method}
                type="button"
                className={`payment-choice ${paymentMethod === method ? 'selected' : ''}`}
                onClick={() => setPaymentMethod(method)}
              >
                {method}
              </button>
            ))}
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', margin: 0 }}>
            {paymentMethod === 'Cash on Delivery'
              ? 'Pay in cash or card when your order arrives.'
              : `Simulated instant ${paymentMethod} authorization for demo checkout.`}
          </p>
        </div>

        <aside className="card-box">
          <h2 style={{ marginTop: 0 }}>Order Review</h2>

          <div style={{ marginBottom: '1.25rem' }}>
            {cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.55rem 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: '0.9rem'
                }}
              >
                <span>
                  {product.name} × {quantity}
                </span>
                <strong>{formatINR(product.price * quantity)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatINR(cart.itemsPrice)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{cart.shippingPrice === 0 ? 'FREE' : formatINR(cart.shippingPrice)}</span>
          </div>
          <div className="summary-row">
            <span>GST (18%)</span>
            <span>{formatINR(cart.taxPrice)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatINR(cart.totalPrice)}</span>
          </div>

          <button
            type="submit"
            className="btn btn-accent"
            disabled={submitting}
            style={{ width: '100%', marginTop: '0.75rem' }}
          >
            {submitting ? 'Placing Order...' : `Place Order (${formatINR(cart.totalPrice)})`}
          </button>
        </aside>
      </form>
    </div>
  );
}

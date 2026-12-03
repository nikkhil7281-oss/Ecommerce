import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { formatINR } from '../utils/currency.js';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    apiRequest(`/orders/${id}`)
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err.message || 'Could not load order.'))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) {
    return <div className="container" style={{ padding: '3rem 0' }}>Loading order confirmation...</div>;
  }

  if (error || !order) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <div className="alert alert-error">{error || 'Order not found.'}</div>
        <Link to="/orders" className="btn btn-primary">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '820px', padding: '2.5rem 0 4rem' }}>
      <div className="card-box">
        <span className="status-badge Processing">Order Confirmed</span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, margin: '0.75rem 0 0.35rem' }}>
          Thank you for your order!
        </h1>
        <p style={{ color: 'var(--ink-muted)', marginTop: 0 }}>
          Order reference <strong>{order.orderNumber}</strong> • Payment: {order.paymentMethod} ({order.paymentStatus})
        </p>

        <div style={{ margin: '1.5rem 0', padding: '1rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-sm)' }}>
          <strong>Shipping to:</strong>
          <div>
            {order.shippingAddress.fullName} — {order.shippingAddress.phone}
          </div>
          <div>
            {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </div>
        </div>

        <div>
          {order.orderItems.map((item) => (
            <div
              key={`${item.product}-${item.name}`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--border)'
              }}
            >
              <div>
                <strong>{item.name}</strong>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  Qty: {item.quantity} × {formatINR(item.price)}
                </div>
              </div>
              <strong>{formatINR(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '1rem' }}>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatINR(order.itemsPrice)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{order.shippingPrice === 0 ? 'FREE' : formatINR(order.shippingPrice)}</span>
          </div>
          <div className="summary-row">
            <span>GST (18%)</span>
            <span>{formatINR(order.taxPrice)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total Paid</span>
            <span>{formatINR(order.totalPrice)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-primary">
            View Order History
          </Link>
          <Link to="/" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

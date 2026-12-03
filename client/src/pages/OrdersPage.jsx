import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

export default function OrdersPage() {
  const { showToast } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/orders/my')
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message || 'Failed to load orders.'))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (orderId) => {
    try {
      const data = await apiRequest(`/orders/${orderId}/cancel`, { method: 'PATCH' });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      showToast('Order cancelled and stock restored');
    } catch (err) {
      showToast(err.message || 'Could not cancel order', 'error');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '920px', paddingBottom: '4rem' }}>
      <div className="page-header">
        <h1>Order History</h1>
        <p>Track and manage your recent purchases</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
            Once you complete checkout, your orders will appear here.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => (
            <div key={order._id} className="card-box">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  paddingBottom: '0.85rem',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <div>
                  <strong>{order.orderNumber}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                    Placed on {new Date(order.createdAt).toLocaleDateString()} • {order.paymentMethod} (
                    {order.paymentStatus})
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span className={`status-badge ${order.status}`}>{order.status}</span>
                  <strong>{formatINR(order.totalPrice)}</strong>
                </div>
              </div>

              <div style={{ padding: '0.85rem 0' }}>
                {order.orderItems.map((item) => (
                  <div
                    key={`${order._id}-${item.product}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.92rem',
                      marginBottom: '0.35rem'
                    }}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Link to={`/orders/${order._id}/confirmation`} className="btn btn-outline btn-sm">
                  View Receipt
                </Link>
                {['Pending', 'Processing'].includes(order.status) && (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => handleCancel(order._id)}
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

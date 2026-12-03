import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useCart();

  const [name, setName] = useState('');
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      const saved = user.defaultAddress || {};
      setAddress({
        fullName: saved.fullName || user.name || '',
        phone: saved.phone || '',
        street: saved.street || '',
        city: saved.city || '',
        state: saved.state || '',
        postalCode: saved.postalCode || '',
        country: saved.country || 'India'
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await updateProfile({ name, defaultAddress: address });
      showToast('Profile updated');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '720px', paddingBottom: '4rem' }}>
      <div className="page-header">
        <h1>Account Profile</h1>
        <p>Manage your contact details and default shipping address</p>
      </div>

      <form className="card-box" onSubmit={handleSave}>
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="prof-name">Account Name</label>
            <input
              id="prof-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-email">Email Address</label>
            <input id="prof-email" value={user?.email || ''} disabled />
          </div>

          <div className="form-field">
            <label htmlFor="prof-fullname">Shipping Recipient</label>
            <input
              id="prof-fullname"
              value={address.fullName}
              onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-phone">Phone</label>
            <input
              id="prof-phone"
              value={address.phone}
              onChange={(e) => setAddress((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>

          <div className="form-field full">
            <label htmlFor="prof-street">Street</label>
            <input
              id="prof-street"
              value={address.street}
              onChange={(e) => setAddress((p) => ({ ...p, street: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-city">City</label>
            <input
              id="prof-city"
              value={address.city}
              onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-state">State</label>
            <input
              id="prof-state"
              value={address.state}
              onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-postal">Postal Code</label>
            <input
              id="prof-postal"
              value={address.postalCode}
              onChange={(e) => setAddress((p) => ({ ...p, postalCode: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="prof-country">Country</label>
            <input
              id="prof-country"
              value={address.country}
              onChange={(e) => setAddress((p) => ({ ...p, country: e.target.value }))}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

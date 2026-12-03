import { useCart } from '../context/CartContext.jsx';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;

  return (
    <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status">
      <span>{toast.message}</span>
    </div>
  );
}

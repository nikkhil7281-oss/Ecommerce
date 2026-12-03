import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';
import RatingStars from './RatingStars.jsx';

export default function ProductCard({ product }) {
  const { addToCart, showToast } = useCart();
  const [adding, setAdding] = useState(false);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleQuickAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product, 1);
    } catch (err) {
      showToast(err.message || 'Could not add item to cart', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-thumb-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.countInStock <= 0 ? (
          <span className="badge-float badge-out">Out of Stock</span>
        ) : hasDiscount ? (
          <span className="badge-float">Save {discountPct}%</span>
        ) : null}
      </Link>

      <div className="product-body">
        <div className="product-meta-row">
          <span>{product.category}</span>
          <span>{product.brand}</span>
        </div>

        <h3 className="product-title">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>

        <RatingStars rating={product.rating} numReviews={product.numReviews} />

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">{formatINR(product.price)}</span>
            {hasDiscount && (
              <span className="price-original">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={product.countInStock <= 0 || adding}
            onClick={handleQuickAdd}
          >
            {product.countInStock <= 0 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

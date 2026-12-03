import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import RatingStars from '../components/RatingStars.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../utils/currency.js';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart, showToast } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiRequest(`/products/${idOrSlug}`)
      .then((data) => {
        if (!active) return;
        setProduct(data.product);
        setQty(1);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Product not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await addToCart(product, qty);
    } catch (err) {
      showToast(err.message || 'Failed to add to cart', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!product) return;
    setReviewLoading(true);
    setReviewError('');

    try {
      const data = await apiRequest(`/products/${product._id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(reviewRating), comment: reviewComment })
      });
      setProduct(data.product);
      setReviewComment('');
      showToast('Review saved');
    } catch (err) {
      setReviewError(err.message || 'Could not submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '3rem 0' }}>
        <div className="empty-state">
          <h2>{error || 'Product not found'}</h2>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  return (
    <div className="container">
      <div style={{ paddingTop: '1.5rem', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
        <Link to="/">Shop</Link> / <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link> /{' '}
        <span>{product.name}</span>
      </div>

      <section className="detail-layout">
        <div className="detail-image-box">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="detail-panel">
          <div className="product-meta-row" style={{ marginBottom: '0.5rem' }}>
            <span>{product.brand}</span>
            <span>{product.category}</span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 400, margin: '0 0 0.75rem', fontSize: '2.1rem', lineHeight: 1.15 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <RatingStars rating={product.rating} numReviews={product.numReviews} />
            <span className={`stock-pill ${product.countInStock > 0 ? 'in-stock' : 'out-stock'}`}>
              {product.countInStock > 0 ? `${product.countInStock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="price-group" style={{ marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 700 }}>{formatINR(product.price)}</span>
            {hasDiscount && (
              <span className="price-original" style={{ fontSize: '1.05rem' }}>
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem' }}>{product.description}</p>

          {product.countInStock > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="qty-selector" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(product.countInStock, prev + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={adding}
                onClick={handleAddToCart}
                style={{ flex: 1, minWidth: '180px' }}
              >
                {adding ? 'Adding to Cart...' : `Add ${qty} to Cart`}
              </button>
            </div>
          )}

          {product.specs && product.specs.length > 0 && (
            <div className="specs-table">
              {product.specs.map((spec) => (
                <div key={spec.label} className="spec-row">
                  <span className="spec-label">{spec.label}</span>
                  <span className="spec-value">{spec.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="reviews-section">
        <div className="card-box">
          <h2 style={{ marginTop: 0 }}>Customer Reviews ({product.reviews?.length || 0})</h2>
          {!product.reviews || product.reviews.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)' }}>No reviews yet. Be the first to review this item.</p>
          ) : (
            product.reviews.map((rev) => (
              <div key={rev._id || `${rev.user}-${rev.createdAt}`} className="review-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <strong>{rev.name}</strong>
                  <RatingStars rating={rev.rating} />
                </div>
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{rev.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="card-box">
          <h3 style={{ marginTop: 0 }}>Write a Review</h3>
          {!isAuthenticated ? (
            <p style={{ color: 'var(--ink-muted)' }}>
              Please <Link to="/login" style={{ textDecoration: 'underline', fontWeight: 600 }}>sign in</Link> to post a customer review.
            </p>
          ) : (
            <form onSubmit={handleSubmitReview}>
              {reviewError && <div className="alert alert-error">{reviewError}</div>}

              <div className="form-field">
                <label htmlFor="review-rating">Rating</label>
                <select
                  id="review-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(e.target.value)}
                >
                  <option value="5">5 — Exceptional</option>
                  <option value="4">4 — Very Good</option>
                  <option value="3">3 — Solid</option>
                  <option value="2">2 — Fair</option>
                  <option value="1">1 — Poor</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="review-comment">Your Review</label>
                <textarea
                  id="review-comment"
                  rows={4}
                  required
                  placeholder="Share how this product performs in daily use..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={reviewLoading}>
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

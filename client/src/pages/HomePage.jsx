import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import ProductCard from '../components/ProductCard.jsx';

const CATEGORY_LIST = ['All', 'Electronics', 'Apparel', 'Home & Living', 'Accessories', 'Footwear'];

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    if (inStockOnly) params.set('inStock', 'true');
    params.set('page', String(page));
    params.set('limit', '8');

    apiRequest(`/products?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setProducts(data.products || []);
        setMeta({ page: data.page || 1, pages: data.pages || 1, total: data.total || 0 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, sort, inStockOnly, page]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === 'All' || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  return (
    <div className="container">
      <section className="hero">
        <div>
          <span className="hero-eyebrow">Curated Everyday Goods</span>
          <h1>Thoughtful tools, apparel, and objects built to last.</h1>
          <p>
            Browse electronics, heavyweight knitwear, ceramics, and everyday carry — backed by live
            inventory, persistent MongoDB carts, and instant order checkout.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a href="#catalog" className="btn btn-accent">
              Browse Catalog
            </a>
            {search && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => updateFilter({ search: '' })}
              >
                Clear search: “{search}”
              </button>
            )}
          </div>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <strong>12+</strong>
            <span>Curated Essentials</span>
          </div>
          <div className="hero-metric">
            <strong>₹2,999+</strong>
            <span>Free Shipping</span>
          </div>
          <div className="hero-metric">
            <strong>100%</strong>
            <span>Live Stock Sync</span>
          </div>
        </div>
      </section>

      <section id="catalog">
        <div className="catalog-controls">
          <div className="category-pills" role="tablist" aria-label="Product Categories">
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${category === cat ? 'active' : ''}`}
                onClick={() => updateFilter({ category: cat })}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="sort-controls">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateFilter({ inStock: e.target.checked })}
              />
              In stock only
            </label>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="skeleton-grid">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="skeleton-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h2>No products matched your filters</h2>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>
              Try clearing your search term or selecting another category.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSearchParams({})}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Showing {products.length} of {meta.total} products
            </p>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {meta.pages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={meta.page <= 1}
                  onClick={() => updateFilter({ page: meta.page - 1 })}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                  Page {meta.page} of {meta.pages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={meta.page >= meta.pages}
                  onClick={() => updateFilter({ page: meta.page + 1 })}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

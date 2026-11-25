import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getProduct } from '../api/products'
import { getProductInsights } from '../api/ai'
import { useCart } from '../context/CartContext'
import Loader from '../components/Loader'
import './ProductDetail.css'

function StarRating({ rating }) {
  return (
    <div className="pd-stars">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db', fontSize: '1.3rem' }}>★</span>
      ))}
      <span className="pd-rating-text">{rating?.toFixed(1) || '0.0'} / 5</span>
    </div>
  )
}

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    setLoading(true)
    setInsights(null)
    setQty(1)
    setActiveImg(0)

    getProduct(id)
      .then(res => {
        const p = res.data?.data?.product || res.data?.data || res.data?.product || res.data
        setProduct(p)
        setError('')
        return getProductInsights(id)
          .then(aiRes => setInsights(aiRes.data?.data || null))
          .catch(() => {})
      })
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = async () => {
    setAdding(true)
    try {
      await addToCart(product, qty)
      setAdded(true)
      setTimeout(() => setAdded(false), 2500)
      return true
    } catch (err) {
      console.error(err)
      return false
    } finally {
      setAdding(false)
    }
  }

  const handleBuyNow = async () => {
    const ok = await handleAddToCart()
    if (ok) navigate('/cart')
  }

  if (loading) return <Loader />
  if (error || !product) return (
    <div className="page-wrapper container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error || 'Product not found.'}</p>
        <Link to="/products" className="btn btn-primary">Back to Products</Link>
      </div>
    </div>
  )

  const images = product.images?.length ? product.images : ['/products/sony-wh1000xm5.svg']
  const inStock = product.stock > 0

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/products">Products</Link>
          <span>›</span>
          <span>{product.name}</span>
        </nav>

        <div className="pd-layout">
          {/* Images */}
          <div className="pd-images">
            <div className="pd-main-image-wrap">
              <img
                src={images[activeImg]}
                alt={product.name}
                className="pd-main-image"
                onError={e => { e.target.src = `https://placehold.co/500x400/e2e8f0/64748b?text=${encodeURIComponent(product.name)}` }}
              />
            </div>
            {images.length > 1 && (
              <div className="pd-thumbs">
                {images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${product.name} ${i + 1}`}
                    className={`pd-thumb ${activeImg === i ? 'active' : ''}`}
                    onClick={() => setActiveImg(i)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            <div className="pd-badges">
              <span className="badge badge-primary">{product.category}</span>
              {inStock ? (
                <span className="badge badge-success">In Stock ({product.stock})</span>
              ) : (
                <span className="badge badge-danger">Out of Stock</span>
              )}
            </div>

            <h1 className="pd-title">{product.name}</h1>
            <p className="pd-brand">by <strong>{product.brand || 'ShopZone'}</strong></p>

            <StarRating rating={product.ratings?.average || 0} />
            <p className="pd-review-count">{(product.ratings?.count || 0).toLocaleString('en-IN')} reviews</p>

            <div className="pd-price">₹{product.price?.toLocaleString('en-IN')}</div>

            <p className="pd-description">{product.description}</p>

            {inStock && (
              <div className="pd-qty-row">
                <span className="pd-qty-label">Quantity:</span>
                <div className="pd-qty-controls">
                  <button
                    className="qty-btn-lg"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                  >−</button>
                  <span className="qty-val-lg">{qty}</span>
                  <button
                    className="qty-btn-lg"
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    disabled={qty >= product.stock}
                  >+</button>
                </div>
              </div>
            )}

            <div className="pd-actions">
              <button
                className={`btn btn-primary pd-add-btn ${added ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={!inStock || adding}
              >
                {!inStock ? 'Out of Stock' : adding ? 'Adding...' : added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
              </button>
              <button
                className="btn btn-outline"
                onClick={handleBuyNow}
                disabled={!inStock || adding}
              >
                Buy Now
              </button>
            </div>

            <div className="pd-features">
              <div className="pd-feature">🚚 Free delivery on orders above ₹500</div>
              <div className="pd-feature">🔄 Easy 30-day returns</div>
              <div className="pd-feature">🔒 Secure payment guaranteed</div>
            </div>

            {/* AI Quick Insights */}
            {insights && (
              <div className="pd-ai-box">
                <div className="pd-ai-header">
                  <span className="pd-ai-pill">✨ AI Quick Take</span>
                </div>
                <p className="pd-ai-summary">{insights.summary}</p>
                <p className="pd-ai-bestfor">
                  <strong>Best for:</strong> {insights.bestFor}
                </p>
                {insights.highlights?.length > 0 && (
                  <ul className="pd-ai-list">
                    {insights.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* AI Smart Pairings */}
        {insights?.pairedProducts?.length > 0 && (
          <section className="pd-pairings">
            <h2 className="pd-pairings-title">✨ AI Recommended Pairings</h2>
            <div className="pd-pairings-grid">
              {insights.pairedProducts.map(pair => (
                <div key={pair._id} className="pd-pair-card">
                  <Link to={`/products/${pair._id}`} className="pd-pair-link">
                    <img
                      src={pair.images?.[0] || '/products/atomic-habits.svg'}
                      alt={pair.name}
                      className="pd-pair-img"
                    />
                    <div className="pd-pair-info">
                      <span className="pd-pair-cat">{pair.category}</span>
                      <h4>{pair.name}</h4>
                      <span className="pd-pair-price">₹{pair.price?.toLocaleString('en-IN')}</span>
                    </div>
                  </Link>
                  <button
                    className="btn btn-outline pd-pair-btn"
                    onClick={() => addToCart(pair, 1)}
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default ProductDetail

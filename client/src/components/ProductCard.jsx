import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

function StarRating({ rating }) {
  return (
    <div className="star-rating" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map(star => (
        <span key={star} className={star <= Math.round(rating) ? 'star filled' : 'star'}>★</span>
      ))}
      <span className="rating-value">({rating?.toFixed(1) || '0.0'})</span>
    </div>
  )
}

function ProductCard({ product, onAddToCart }) {
  const { addToCart } = useCart()
  const [adding, setAdding] = React.useState(false)
  const [added, setAdded] = React.useState(false)

  const imgSrc = product.images?.[0] || '/products/sony-wh1000xm5.svg'

  const handleAdd = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setAdding(true)
    try {
      await addToCart(product, 1)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
      if (onAddToCart) onAddToCart(product)
    } catch (err) {
      console.error('Add to cart error:', err)
    } finally {
      setAdding(false)
    }
  }

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-card-image-wrapper">
        <img
          src={imgSrc}
          alt={product.name}
          className="product-card-image"
          onError={e => {
            e.target.src = `https://placehold.co/300x200/e2e8f0/64748b?text=No+Image`
          }}
          loading="lazy"
        />
        <span className="product-category-badge">{product.category}</span>
      </div>
      <div className="product-card-body">
        <p className="product-brand">{product.brand || 'Generic'}</p>
        <h3 className="product-name">{product.name}</h3>
        <StarRating rating={product.ratings?.average || 0} />
        <div className="product-card-footer">
          <span className="product-price">₹{product.price?.toLocaleString('en-IN')}</span>
          <button
            className={`add-to-cart-btn ${added ? 'added' : ''}`}
            onClick={handleAdd}
            disabled={adding || product.stock === 0}
            aria-label={`Add ${product.name} to cart`}
          >
            {product.stock === 0 ? 'Out of Stock' : adding ? '...' : added ? '✓ Added' : '+ Cart'}
          </button>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard

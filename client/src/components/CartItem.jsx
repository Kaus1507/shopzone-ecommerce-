import React from 'react'
import { useCart } from '../context/CartContext'
import './CartItem.css'

function CartItem({ item }) {
  const { updateQty, removeFromCart } = useCart()

  const product = item.product || item
  const productId = product._id || item.product?._id
  const name = item.name || product.name
  const price = item.price || product.price || 0
  const quantity = item.quantity || 1
  const image = item.image || product.images?.[0] || '/products/sony-wh1000xm5.svg'
  const subtotal = price * quantity

  const handleQtyChange = (delta) => {
    const newQty = quantity + delta
    if (newQty < 1) return
    updateQty(productId, newQty)
  }

  const handleRemove = () => {
    removeFromCart(productId)
  }

  return (
    <div className="cart-item">
      <img
        src={image}
        alt={name}
        className="cart-item-image"
        onError={e => { e.target.src = `https://placehold.co/80x80/e2e8f0/64748b?text=No+Image` }}
      />
      <div className="cart-item-info">
        <h4 className="cart-item-name">{name}</h4>
        <p className="cart-item-price">₹{price.toLocaleString('en-IN')} each</p>
      </div>
      <div className="cart-item-controls">
        <div className="qty-controls">
          <button
            className="qty-btn"
            onClick={() => handleQtyChange(-1)}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="qty-value">{quantity}</span>
          <button
            className="qty-btn"
            onClick={() => handleQtyChange(1)}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <span className="cart-item-subtotal">₹{subtotal.toLocaleString('en-IN')}</span>
        <button className="remove-btn" onClick={handleRemove} aria-label="Remove item">
          🗑️
        </button>
      </div>
    </div>
  )
}

export default CartItem

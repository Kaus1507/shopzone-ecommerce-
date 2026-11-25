import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import CartItem from '../components/CartItem'
import './Cart.css'

function Cart() {
  const { cartItems, cartTotal, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const shipping = cartTotal > 500 ? 0 : cartItems.length > 0 ? 50 : 0
  const tax = Math.round(cartTotal * 0.18)
  const total = cartTotal + shipping + tax

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } })
    } else {
      navigate('/checkout')
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="page-wrapper container">
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">Shopping Cart</h1>
        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items-section">
            <div className="cart-items-header">
              <span>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</span>
              <button className="clear-cart-btn" onClick={clearCart}>Clear Cart</button>
            </div>
            <div className="cart-items-list">
              {cartItems.map((item, i) => (
                <CartItem key={item._id || item.product?._id || i} item={item} />
              ))}
            </div>
            <div className="cart-continue">
              <Link to="/products" className="btn btn-ghost">← Continue Shopping</Link>
            </div>
          </div>

          {/* Summary */}
          <div className="cart-summary-box">
            <h3 className="cart-summary-title">Order Summary</h3>
            <div className="cart-summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'free-shipping' : ''}>
                  {shipping === 0 && cartItems.length > 0 ? '🎉 Free' : `₹${shipping}`}
                </span>
              </div>
              {shipping === 0 && cartItems.length > 0 && (
                <p className="free-shipping-note">Free shipping on orders above ₹500</p>
              )}
              {shipping > 0 && (
                <p className="free-shipping-note">
                  Add ₹{(500 - cartTotal).toLocaleString('en-IN')} more for free shipping
                </p>
              )}
              <div className="summary-row">
                <span>Tax (18% GST)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-divider" />
              <div className="summary-row total-row">
                <strong>Total</strong>
                <strong>₹{total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
            <button
              className="btn btn-primary checkout-btn"
              onClick={handleCheckout}
            >
              {isAuthenticated ? '🔒 Proceed to Checkout' : '🔑 Login to Checkout'}
            </button>
            <div className="secure-badges">
              <span>🔒 Secure Checkout</span>
              <span>✅ 30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder } from '../api/orders'
import { useCart } from '../context/CartContext'
import './Checkout.css'

const STEPS = ['Shipping', 'Payment', 'Review']

const PAYMENT_METHODS = [
  { id: 'Credit Card', label: '💳 Credit Card' },
  { id: 'Debit Card',  label: '🏧 Debit Card' },
  { id: 'UPI',         label: '📱 UPI' },
  { id: 'Cash on Delivery', label: '💵 Cash on Delivery' },
]

const initialAddress = { street: '', city: '', state: '', zipCode: '', country: 'India' }

function Checkout() {
  const navigate = useNavigate()
  const { cartItems, cartTotal, clearCart } = useCart()
  const [step, setStep] = useState(0)
  const [address, setAddress] = useState(initialAddress)
  const [payment, setPayment] = useState('UPI')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const shipping = cartTotal > 500 ? 0 : 50
  const tax = Math.round(cartTotal * 0.18)
  const total = cartTotal + shipping + tax

  const validateAddress = () => {
    const errs = {}
    if (!address.street.trim()) errs.street = 'Street is required'
    if (!address.city.trim()) errs.city = 'City is required'
    if (!address.state.trim()) errs.state = 'State is required'
    if (!address.zipCode.trim()) errs.zipCode = 'ZIP code is required'
    if (!address.country.trim()) errs.country = 'Country is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (step === 0 && !validateAddress()) return
    setStep(s => s + 1)
  }

  const handlePlaceOrder = async () => {
    setSubmitting(true)
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product: item.product?._id || item._id,
          name: item.name || item.product?.name,
          price: item.price || item.product?.price,
          quantity: item.quantity,
          image: item.image || item.product?.images?.[0] || ''
        })),
        shippingAddress: address,
        paymentMethod: payment,
        itemsPrice: cartTotal,
        shippingPrice: shipping,
        taxPrice: tax,
        totalPrice: total
      }
      const res = await createOrder(orderData)
      const orderId = res.data?.data?._id || res.data?.data?.order?._id || res.data?.order?._id
      await clearCart()
      navigate(`/orders/${orderId}`)
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Failed to place order. Please try again.' })
      setSubmitting(false)
    }
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">Checkout</h1>

        {/* Step Indicator */}
        <div className="steps-indicator">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                <div className="step-circle">{i < step ? '✓' : i + 1}</div>
                <span className="step-label">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-form-section">

            {/* Step 1: Shipping */}
            {step === 0 && (
              <div className="checkout-card">
                <h2 className="checkout-step-title">📦 Shipping Address</h2>
                <div className="form-group">
                  <label>Street Address</label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={e => setAddress({ ...address, street: e.target.value })}
                    placeholder="123 Main St, Apartment 4B"
                  />
                  {errors.street && <span className="error-msg">{errors.street}</span>}
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      value={address.city}
                      onChange={e => setAddress({ ...address, city: e.target.value })}
                      placeholder="Mumbai"
                    />
                    {errors.city && <span className="error-msg">{errors.city}</span>}
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      value={address.state}
                      onChange={e => setAddress({ ...address, state: e.target.value })}
                      placeholder="Maharashtra"
                    />
                    {errors.state && <span className="error-msg">{errors.state}</span>}
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-group">
                    <label>ZIP Code</label>
                    <input
                      type="text"
                      value={address.zipCode}
                      onChange={e => setAddress({ ...address, zipCode: e.target.value })}
                      placeholder="400001"
                    />
                    {errors.zipCode && <span className="error-msg">{errors.zipCode}</span>}
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      value={address.country}
                      onChange={e => setAddress({ ...address, country: e.target.value })}
                      placeholder="India"
                    />
                    {errors.country && <span className="error-msg">{errors.country}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 1 && (
              <div className="checkout-card">
                <h2 className="checkout-step-title">💳 Payment Method</h2>
                <div className="payment-options">
                  {PAYMENT_METHODS.map(pm => (
                    <label
                      key={pm.id}
                      className={`payment-option ${payment === pm.id ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={pm.id}
                        checked={payment === pm.id}
                        onChange={() => setPayment(pm.id)}
                      />
                      <span>{pm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 2 && (
              <div className="checkout-card">
                <h2 className="checkout-step-title">📋 Order Review</h2>
                <div className="review-section">
                  <h4>Shipping to:</h4>
                  <p className="review-address">
                    {address.street}, {address.city}, {address.state} - {address.zipCode}, {address.country}
                  </p>
                </div>
                <div className="review-section">
                  <h4>Payment: {payment}</h4>
                </div>
                <div className="review-section">
                  <h4>Items ({cartItems.length})</h4>
                  <div className="review-items">
                    {cartItems.map((item, i) => {
                      const name = item.name || item.product?.name
                      const price = item.price || item.product?.price || 0
                      return (
                        <div key={i} className="review-item">
                          <span className="review-item-name">{name}</span>
                          <span className="review-item-qty">×{item.quantity}</span>
                          <span className="review-item-price">₹{(price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                {errors.submit && <p className="error-msg">{errors.submit}</p>}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="checkout-nav">
              {step > 0 && (
                <button className="btn btn-outline" onClick={() => setStep(s => s - 1)}>
                  ← Back
                </button>
              )}
              {step < 2 ? (
                <button className="btn btn-primary" onClick={handleNext}>
                  Continue →
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={handlePlaceOrder}
                  disabled={submitting}
                >
                  {submitting ? 'Placing Order...' : '✅ Place Order'}
                </button>
              )}
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="checkout-summary">
            <h3>Order Summary</h3>
            <div className="checkout-summary-rows">
              <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
              <div className="summary-row"><span>Tax (18%)</span><span>₹{tax.toLocaleString('en-IN')}</span></div>
              <div className="summary-divider" />
              <div className="summary-row total-row">
                <strong>Total</strong>
                <strong>₹{total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout

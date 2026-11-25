import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrder } from '../api/orders'
import Loader from '../components/Loader'
import './OrderDetail.css'

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'delivered']

const STATUS_COLORS = {
  pending: '#f59e0b',
  processing: '#2563eb',
  shipped: '#8b5cf6',
  delivered: '#10b981',
  cancelled: '#ef4444'
}

function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getOrder(id)
      .then(res => {
        const o = res.data?.data?.order || res.data?.data || res.data?.order || res.data
        setOrder(o)
      })
      .catch(() => setError('Order not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loader />
  if (error || !order) return (
    <div className="page-wrapper container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
      <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error || 'Order not found.'}</p>
      <Link to="/orders" className="btn btn-primary">Back to Orders</Link>
    </div>
  )

  const currentStatusIdx = STATUS_STEPS.indexOf(order.status)

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="od-header">
          <div>
            <h1 className="section-title" style={{ marginBottom: '0.25rem' }}>
              Order #{order._id?.slice(-8).toUpperCase()}
            </h1>
            <p className="od-date">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <span
            className="od-status-badge"
            style={{ background: STATUS_COLORS[order.status] || '#64748b' }}
          >
            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
          </span>
        </div>

        {/* Status Timeline */}
        {order.status !== 'cancelled' && (
          <div className="od-timeline">
            {STATUS_STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`timeline-step ${i <= currentStatusIdx ? 'done' : ''} ${i === currentStatusIdx ? 'current' : ''}`}>
                  <div className="timeline-dot">
                    {i < currentStatusIdx ? '✓' : i + 1}
                  </div>
                  <span className="timeline-label">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`timeline-line ${i < currentStatusIdx ? 'done' : ''}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        <div className="od-layout">
          {/* Items Table */}
          <div className="od-section">
            <h3 className="od-section-title">Order Items</h3>
            <table className="od-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, i) => (
                  <tr key={i}>
                    <td>
                      <div className="od-item-cell">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="od-item-img"
                            onError={e => { e.target.style.display = 'none' }}
                          />
                        )}
                        <span>{item.name}</span>
                      </div>
                    </td>
                    <td>₹{item.price?.toLocaleString('en-IN')}</td>
                    <td>{item.quantity}</td>
                    <td><strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="od-sidebar">
            {/* Shipping */}
            <div className="od-info-box">
              <h4>📦 Shipping Address</h4>
              {order.shippingAddress && (
                <p>
                  {order.shippingAddress.street}<br />
                  {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                  {order.shippingAddress.zipCode}, {order.shippingAddress.country}
                </p>
              )}
            </div>

            {/* Payment */}
            <div className="od-info-box">
              <h4>💳 Payment</h4>
              <p>{order.paymentMethod}</p>
              <p style={{ color: order.isPaid ? 'var(--success)' : 'var(--warning)', fontSize: '0.85rem' }}>
                {order.isPaid ? `✅ Paid on ${new Date(order.paidAt).toLocaleDateString()}` : '⏳ Not yet paid'}
              </p>
            </div>

            {/* Price Breakdown */}
            <div className="od-info-box">
              <h4>💰 Price Breakdown</h4>
              <div className="od-price-row"><span>Items</span><span>₹{order.itemsPrice?.toLocaleString('en-IN')}</span></div>
              <div className="od-price-row"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span></div>
              <div className="od-price-row"><span>Tax (18%)</span><span>₹{order.taxPrice?.toLocaleString('en-IN')}</span></div>
              <div className="od-price-divider" />
              <div className="od-price-row total">
                <strong>Total</strong>
                <strong>₹{order.totalPrice?.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/orders" className="btn btn-ghost">← Back to Orders</Link>
        </div>
      </div>
    </div>
  )
}

export default OrderDetail

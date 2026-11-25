import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../api/orders'
import Loader from '../components/Loader'
import './Orders.css'

const STATUS_COLORS = {
  pending: 'badge-warning',
  processing: 'badge-primary',
  shipped: 'badge-primary',
  delivered: 'badge-success',
  cancelled: 'badge-danger'
}

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyOrders()
      .then(res => {
        const payload = res.data?.data
        const data = Array.isArray(payload) ? payload : (payload?.orders || res.data?.orders || [])
        setOrders(data)
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">My Orders</h1>
        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-orders-icon">📦</div>
            <h2>No orders yet</h2>
            <p>You haven't placed any orders. Start shopping!</p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order._id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <p className="order-id">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <span className={`badge ${STATUS_COLORS[order.status] || 'badge-muted'}`}>
                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                  </span>
                </div>
                <div className="order-card-items">
                  {order.items?.slice(0, 3).map((item, i) => (
                    <span key={i} className="order-item-pill">
                      {item.name} ×{item.quantity}
                    </span>
                  ))}
                  {order.items?.length > 3 && (
                    <span className="order-item-pill more">+{order.items.length - 3} more</span>
                  )}
                </div>
                <div className="order-card-footer">
                  <div className="order-total">
                    <span>Total: </span>
                    <strong>₹{order.totalPrice?.toLocaleString('en-IN')}</strong>
                  </div>
                  <Link to={`/orders/${order._id}`} className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders

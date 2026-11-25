import React, { useState, useEffect } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products'
import { getAllOrders, updateOrderStatus } from '../api/orders'
import { useToast } from '../components/Toast'
import Loader from '../components/Loader'
import './AdminDashboard.css'

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Beauty',
  'Toys',
  'Automotive'
]

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

function AdminDashboard() {
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState('products')
  const [loading, setLoading] = useState(true)

  // Products state
  const [products, setProducts] = useState([])
  const [productSearch, setProductSearch] = useState('')
  const [showProductModal, setShowProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    brand: '',
    stock: '',
    images: ''
  })
  const [submittingProduct, setSubmittingProduct] = useState(false)

  // Orders state
  const [orders, setOrders] = useState([])
  const [updatingOrderId, setUpdatingOrderId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [prodRes, ordRes] = await Promise.all([
        getProducts({ limit: 100 }),
        getAllOrders()
      ])
      const prodData = prodRes.data?.data?.products || prodRes.data?.data || []
      const ordData = ordRes.data?.data || []
      setProducts(prodData)
      setOrders(ordData)
    } catch (err) {
      toast('Failed to load dashboard data', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Stats calculation
  const totalProducts = products.length
  const totalOrders = orders.length
  const totalRevenue = orders.reduce((sum, ord) => sum + (ord.totalPrice || 0), 0)
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length

  // Product modal handlers
  const openAddModal = () => {
    setEditingProduct(null)
    setProductForm({
      name: '',
      description: '',
      price: '',
      category: 'Electronics',
      brand: '',
      stock: '10',
      images: ''
    })
    setShowProductModal(true)
  }

  const openEditModal = (p) => {
    setEditingProduct(p)
    setProductForm({
      name: p.name || '',
      description: p.description || '',
      price: p.price || '',
      category: p.category || 'Electronics',
      brand: p.brand || '',
      stock: p.stock ?? '',
      images: Array.isArray(p.images) ? p.images.join(', ') : (p.images || '')
    })
    setShowProductModal(true)
  }

  const handleProductSubmit = async (e) => {
    e.preventDefault()
    if (!productForm.name || !productForm.price || !productForm.description) {
      toast('Name, description, and price are required', 'warning')
      return
    }

    const payload = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price: Number(productForm.price),
      category: productForm.category,
      brand: productForm.brand.trim(),
      stock: Number(productForm.stock) || 0,
      images: productForm.images
        ? productForm.images.split(',').map(s => s.trim()).filter(Boolean)
        : []
    }

    try {
      setSubmittingProduct(true)
      if (editingProduct) {
        const res = await updateProduct(editingProduct._id, payload)
        const updated = res.data?.data || res.data
        setProducts(prev => prev.map(p => (p._id === editingProduct._id ? updated : p)))
        toast('Product updated successfully', 'success')
      } else {
        const res = await createProduct(payload)
        const created = res.data?.data || res.data
        setProducts(prev => [created, ...prev])
        toast('Product created successfully', 'success')
      }
      setShowProductModal(false)
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save product', 'error')
    } finally {
      setSubmittingProduct(false)
    }
  }

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return
    try {
      await deleteProduct(id)
      setProducts(prev => prev.filter(p => p._id !== id))
      toast('Product deleted', 'info')
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete product', 'error')
    }
  }

  // Order status update handler
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId)
      const res = await updateOrderStatus(orderId, newStatus)
      const updated = res.data?.data || res.data
      setOrders(prev => prev.map(o => (o._id === orderId ? updated : o)))
      toast(`Order status changed to ${newStatus}`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update order status', 'error')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase()) ||
    (p.brand && p.brand.toLowerCase().includes(productSearch.toLowerCase()))
  )

  if (loading) return <Loader />

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Admin Dashboard</h1>
            <p className="admin-subtitle">Manage products, inventory, and customer orders</p>
          </div>
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Add New Product
          </button>
        </div>

        {/* Stats Grid */}
        <div className="admin-stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <span className="stat-label">Total Products</span>
              <span className="stat-value">{totalProducts}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🛍️</div>
            <div className="stat-info">
              <span className="stat-label">Total Orders</span>
              <span className="stat-value">{totalOrders}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <span className="stat-label">Total Revenue</span>
              <span className="stat-value">₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🚚</div>
            <div className="stat-info">
              <span className="stat-label">Delivered</span>
              <span className="stat-value">{deliveredOrders}</span>
            </div>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            📦 Products ({products.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Orders ({orders.length})
          </button>
        </div>

        {/* Tab 1: Products */}
        {activeTab === 'products' && (
          <div className="admin-panel-card">
            <div className="panel-actions">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search products by name, category, or brand..."
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center empty-cell">
                        No products match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map(p => (
                      <tr key={p._id}>
                        <td className="product-cell">
                          <img
                            src={p.images?.[0] || '/products/sony-wh1000xm5.svg'}
                            alt={p.name}
                            className="product-thumb"
                          />
                          <div>
                            <span className="product-cell-name">{p.name}</span>
                            <span className="product-cell-id">ID: {p._id.slice(-6)}</span>
                          </div>
                        </td>
                        <td>
                          <span className="category-pill">{p.category}</span>
                        </td>
                        <td>{p.brand || '—'}</td>
                        <td className="font-semibold">₹{p.price.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`stock-pill ${p.stock > 5 ? 'in-stock' : p.stock > 0 ? 'low-stock' : 'out-stock'}`}>
                            {p.stock} units
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-icon edit" title="Edit" onClick={() => openEditModal(p)}>
                              ✏️
                            </button>
                            <button className="btn-icon delete" title="Delete" onClick={() => handleDeleteProduct(p._id, p.name)}>
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Orders */}
        {activeTab === 'orders' && (
          <div className="admin-panel-card">
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center empty-cell">
                        No orders placed yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map(ord => (
                      <tr key={ord._id}>
                        <td className="order-id-cell">
                          #{ord._id.slice(-8).toUpperCase()}
                        </td>
                        <td>
                          <div className="customer-info">
                            <span className="customer-name">{ord.user?.name || 'Customer'}</span>
                            <span className="customer-email">{ord.user?.email || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="text-muted">
                          {new Date(ord.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td>{ord.items?.length || 0} items</td>
                        <td className="font-semibold">₹{ord.totalPrice?.toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`status-badge ${ord.isPaid ? 'badge-paid' : 'badge-unpaid'}`}>
                            {ord.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>
                        <td>
                          <select
                            className={`status-select status-${ord.status}`}
                            value={ord.status}
                            disabled={updatingOrderId === ord._id}
                            onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                          >
                            {ORDER_STATUSES.map(st => (
                              <option key={st} value={st}>
                                {st.charAt(0).toUpperCase() + st.slice(1)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add / Edit Product Modal */}
        {showProductModal && (
          <div className="modal-backdrop" onClick={() => setShowProductModal(false)}>
            <div className="modal-card" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button className="close-btn" onClick={() => setShowProductModal(false)}>✕</button>
              </div>

              <form onSubmit={handleProductSubmit} className="modal-form">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Wireless Noise Canceling Headphones"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      value={productForm.category}
                      onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                    >
                      {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Brand</label>
                    <input
                      type="text"
                      value={productForm.brand}
                      onChange={e => setProductForm({ ...productForm, brand: e.target.value })}
                      placeholder="e.g. Sony, Nike, Apple"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={productForm.price}
                      onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                      placeholder="e.g. 1999"
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock Quantity *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={productForm.stock}
                      onChange={e => setProductForm({ ...productForm, stock: e.target.value })}
                      placeholder="e.g. 50"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Images (Comma-separated URLs)</label>
                  <input
                    type="text"
                    value={productForm.images}
                    onChange={e => setProductForm({ ...productForm, images: e.target.value })}
                    placeholder="https://images.unsplash.com/..., https://..."
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    rows="4"
                    required
                    value={productForm.description}
                    onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                    placeholder="Detailed product description..."
                  />
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowProductModal(false)}
                    disabled={submittingProduct}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submittingProduct}
                  >
                    {submittingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard

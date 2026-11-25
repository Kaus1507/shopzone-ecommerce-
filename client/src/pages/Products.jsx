import React, { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../api/products'
import ProductCard from '../components/ProductCard'
import { openAIAssistant } from '../components/AIAssistant'
import './Products.css'

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive']

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton-line short" />
        <div className="skeleton-line" />
        <div className="skeleton-line medium" />
        <div className="skeleton-line short" />
      </div>
    </div>
  )
}

function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = parseInt(searchParams.get('page') || '1', 10)
  const maxPrice = parseInt(searchParams.get('maxPrice') || '150000', 10)

  const [localSearch, setLocalSearch] = useState(search)
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice)

  const fetchProducts = useCallback(() => {
    setLoading(true)
    const params = { page, limit: 12 }
    if (category) params.category = category
    if (search) params.search = search
    if (sort) params.sort = sort
    if (maxPrice < 150000) params.maxPrice = maxPrice

    getProducts(params)
      .then(res => {
        const data = res.data?.data || res.data || {}
        setProducts(data.products || [])
        setTotalPages(data.totalPages || data.pages || 1)
        setTotalCount(data.total ?? (data.products?.length || 0))
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [category, search, sort, page, maxPrice])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value)
    else p.delete(key)
    p.delete('page')
    setSearchParams(p)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setParam('search', localSearch)
  }

  const handlePriceChange = (e) => {
    setLocalMaxPrice(Number(e.target.value))
  }

  const handlePriceApply = () => {
    setParam('maxPrice', localMaxPrice < 150000 ? localMaxPrice : '')
  }

  const handlePageChange = (newPage) => {
    const p = new URLSearchParams(searchParams)
    p.set('page', newPage)
    setSearchParams(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="products-page page-wrapper">
      <div className="container">
        {/* Search bar */}
        <form className="search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search products..."
            value={localSearch}
            onChange={e => setLocalSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn">🔍 Search</button>
          <button
            type="button"
            className="search-btn"
            style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}
            onClick={() => openAIAssistant(localSearch)}
          >
            ✨ Ask AI
          </button>
        </form>

        <div className="products-layout">
          {/* Sidebar Filters */}
          <aside className="filters-sidebar">
            <div className="filter-section">
              <h3 className="filter-title">Categories</h3>
              <div className="filter-options">
                <label className="filter-radio">
                  <input
                    type="radio"
                    name="category"
                    checked={!category}
                    onChange={() => setParam('category', '')}
                  />
                  <span>All Categories</span>
                </label>
                {CATEGORIES.map(cat => (
                  <label key={cat} className="filter-radio">
                    <input
                      type="radio"
                      name="category"
                      checked={category === cat}
                      onChange={() => setParam('category', cat)}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Max Price</h3>
              <input
                type="range"
                min="0"
                max="150000"
                step="500"
                value={localMaxPrice}
                onChange={handlePriceChange}
                className="price-slider"
              />
              <div className="price-range-display">
                <span>₹0</span>
                <strong>₹{localMaxPrice.toLocaleString('en-IN')}</strong>
              </div>
              <button className="btn btn-outline" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.85rem' }} onClick={handlePriceApply}>
                Apply
              </button>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Sort By</h3>
              <div className="filter-options">
                {[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'price_asc', label: 'Price: Low to High' },
                  { value: 'price_desc', label: 'Price: High to Low' },
                  { value: 'rating', label: 'Top Rated' },
                ].map(opt => (
                  <label key={opt.value} className="filter-radio">
                    <input
                      type="radio"
                      name="sort"
                      checked={sort === opt.value}
                      onChange={() => setParam('sort', opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {(category || search || maxPrice < 150000) && (
              <button
                className="btn btn-ghost clear-filters-btn"
                onClick={() => setSearchParams({})}
              >
                ✕ Clear All Filters
              </button>
            )}
          </aside>

          {/* Product Grid */}
          <div className="products-content">
            <div className="products-header">
              <p className="products-count">
                {loading ? 'Loading...' : `${totalCount} product${totalCount !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {loading ? (
              <div className="products-grid-layout">
                {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="no-products">
                <div className="no-products-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your filters or search term.</p>
                <button className="btn btn-primary" onClick={() => setSearchParams({})}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="products-grid-layout">
                  {products.map(p => <ProductCard key={p._id} product={p} />)}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      className="page-btn"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      ← Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        className={`page-btn ${p === page ? 'active' : ''}`}
                        onClick={() => handlePageChange(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      className="page-btn"
                      disabled={page >= totalPages}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Products

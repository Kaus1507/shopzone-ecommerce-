import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api/products'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'
import { openAIAssistant } from '../components/AIAssistant'
import './Home.css'

const CATEGORIES = [
  { name: 'Electronics',    emoji: '💻' },
  { name: 'Clothing',       emoji: '👗' },
  { name: 'Books',          emoji: '📚' },
  { name: 'Home & Garden',  emoji: '🏡' },
  { name: 'Sports',         emoji: '⚽' },
  { name: 'Beauty',         emoji: '💄' },
  { name: 'Toys',           emoji: '🧸' },
  { name: 'Automotive',     emoji: '🚗' },
]

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [aiQuery, setAiQuery] = useState('')

  useEffect(() => {
    getProducts({ limit: 8, sort: 'rating' })
      .then(res => {
        const data = res.data?.data?.products || res.data?.products || []
        setProducts(data)
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const handleAISubmit = (e) => {
    e.preventDefault()
    if (!aiQuery.trim()) {
      openAIAssistant()
      return
    }
    openAIAssistant(aiQuery.trim())
    setAiQuery('')
  }

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">✨ AI-Powered Shopping Experience</div>
          <h1 className="hero-title">
            Shop Smarter,<br />
            <span className="hero-highlight">Find Faster</span>
          </h1>
          <p className="hero-subtitle">
            Curated products with instant AI recommendations, smart budgets, and fast delivery across India.
          </p>

          {/* Inline AI Search Bar */}
          <form className="hero-ai-bar" onSubmit={handleAISubmit}>
            <span className="hero-ai-icon">✨</span>
            <input
              type="text"
              placeholder="Ask AI: e.g. 'Gifts under ₹5,000' or 'WFH desk setup'"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
            />
            <button type="submit">Ask AI</button>
          </form>

          <div className="hero-ai-chips">
            <span>Try:</span>
            {['Gifts under ₹5,000', 'WFH setup under ₹25k', 'Skincare for dry skin'].map(prompt => (
              <button
                key={prompt}
                type="button"
                className="hero-ai-chip"
                onClick={() => openAIAssistant(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="hero-cta">
            <Link to="/products" className="btn-hero-primary">
              🛍️ Browse Catalog
            </Link>
            <Link to="/register" className="btn-hero-secondary">
              Create Account
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-emoji-grid">
            {CATEGORIES.map(c => (
              <Link
                key={c.name}
                to={`/products?category=${encodeURIComponent(c.name)}`}
                className="hero-emoji-item"
                title={c.name}
              >
                <span>{c.emoji}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-bar">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">✨</span>
              <div>
                <strong>AI Shopping Assistant</strong>
                <p>Natural-language budget & gift finder</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🚚</span>
              <div>
                <strong>Free Shipping</strong>
                <p>On orders above ₹500</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <div>
                <strong>Secure Auth</strong>
                <p>JWT & encrypted password protection</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔄</span>
              <div>
                <strong>Easy Returns</strong>
                <p>30-day hassle-free return policy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section container">
        <h2 className="section-title">Shop by Category</h2>
        <div className="categories-grid">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="category-card"
            >
              <span className="category-emoji">{cat.emoji}</span>
              <span className="category-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section container">
        <div className="section-header">
          <h2 className="section-title">Top Rated Products</h2>
          <Link to="/products" className="view-all-link">View All →</Link>
        </div>
        {loading ? (
          <Loader />
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>No products yet. <Link to="/products">Browse all</Link></p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="container">
          <h2>Ready to start shopping?</h2>
          <p>Sign in or create an account to save your cart and track orders.</p>
          <Link to="/register" className="btn-hero-primary">
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home

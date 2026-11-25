import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { askAI } from '../api/ai'
import { useCart } from '../context/CartContext'
import './AIAssistant.css'

const STARTER_PROMPTS = [
  'Gifts under ₹5,000',
  'WFH setup under ₹25,000',
  'Best headphones for travel',
  'Fitness & health gear'
]

export function openAIAssistant(query = '') {
  window.dispatchEvent(new CustomEvent('shopzone:open-ai', { detail: { query } }))
}

function AIAssistant() {
  const { addToCart } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [addingId, setAddingId] = useState(null)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm your ShopZone AI concierge. Tell me what you're looking for or your budget — I'll find the best matches right away.",
      recommendations: [],
      followUps: STARTER_PROMPTS
    }
  ])

  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  const submitQuery = async (queryText) => {
    const trimmed = queryText.trim()
    if (!trimmed || loading) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await askAI(trimmed, 4)
      const data = res.data?.data || {}
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Here are my top recommendations for you:',
          mode: data.mode,
          recommendations: data.recommendations || [],
          followUps: data.followUps || []
        }
      ])
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Sorry, I had trouble reaching the AI service. Please try again in a moment.',
          recommendations: [],
          followUps: STARTER_PROMPTS.slice(0, 2)
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const onOpenEvent = (e) => {
      setIsOpen(true)
      const q = e?.detail?.query
      if (q && q.trim()) {
        submitQuery(q)
      }
    }
    window.addEventListener('shopzone:open-ai', onOpenEvent)
    return () => window.removeEventListener('shopzone:open-ai', onOpenEvent)
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    submitQuery(input)
  }

  const handleQuickAdd = async (product) => {
    setAddingId(product._id)
    try {
      await addToCart(product, 1)
    } catch {
      // toast handled by CartContext
    } finally {
      setAddingId(null)
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          className="ai-fab"
          onClick={() => setIsOpen(true)}
          aria-label="Open ShopZone AI Assistant"
        >
          <span className="ai-fab-sparkle">✨</span>
          <span>Ask AI</span>
        </button>
      )}

      {isOpen && (
        <aside className="ai-drawer" aria-label="ShopZone AI Assistant">
          <div className="ai-drawer-header">
            <div className="ai-header-title">
              <span className="ai-badge-dot">✨</span>
              <div>
                <h3>ShopZone AI</h3>
                <p>Smart Shopping Concierge</p>
              </div>
            </div>
            <button
              className="ai-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
            >
              ✕
            </button>
          </div>

          <div className="ai-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`ai-msg ai-msg-${msg.role}`}>
                <div className="ai-bubble">
                  <p>{msg.text}</p>
                </div>

                {msg.recommendations?.length > 0 && (
                  <div className="ai-recs">
                    {msg.recommendations.map(prod => (
                      <div key={prod._id} className="ai-rec-card">
                        <Link
                          to={`/products/${prod._id}`}
                          className="ai-rec-link"
                          onClick={() => setIsOpen(false)}
                        >
                          <img
                            src={prod.images?.[0] || '/products/sony-wh1000xm5.svg'}
                            alt={prod.name}
                            className="ai-rec-img"
                          />
                          <div className="ai-rec-meta">
                            <span className="ai-rec-reason">{prod.aiReason}</span>
                            <h4>{prod.name}</h4>
                            <span className="ai-rec-price">₹{prod.price?.toLocaleString('en-IN')}</span>
                          </div>
                        </Link>
                        <button
                          className="ai-rec-add"
                          onClick={() => handleQuickAdd(prod)}
                          disabled={addingId === prod._id || prod.stock === 0}
                        >
                          {addingId === prod._id ? '...' : '+ Add'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.followUps?.length > 0 && (
                  <div className="ai-chips">
                    {msg.followUps.map((chip, idx) => (
                      <button
                        key={idx}
                        className="ai-chip"
                        onClick={() => submitQuery(chip)}
                        disabled={loading}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-msg ai-msg-assistant">
                <div className="ai-bubble ai-typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="ai-input-bar" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask e.g. 'Gifts under ₹5,000'..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </aside>
      )}
    </>
  )
}

export default AIAssistant

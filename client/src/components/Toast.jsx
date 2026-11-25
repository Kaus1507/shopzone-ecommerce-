import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

let _addToast = null

export function useToast() {
  const ctx = useContext(ToastContext)
  return ctx || { toast: () => {} }
}

// Global toast helper callable outside of React tree
export function showToast(message, type = 'info') {
  if (_addToast) _addToast(message, type)
}

function Toast() {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }, [])

  _addToast = addToast

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' }

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      <div style={{
        position: 'fixed',
        top: '80px',
        right: '1rem',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        maxWidth: '340px',
        width: '100%'
      }}>
        {toasts.map(t => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
              padding: '0.75rem 1rem',
              background: t.type === 'success' ? '#d1fae5'
                : t.type === 'error' ? '#fee2e2'
                : t.type === 'warning' ? '#fef3c7'
                : '#dbeafe',
              borderLeft: `4px solid ${
                t.type === 'success' ? 'var(--success)'
                : t.type === 'error' ? 'var(--danger)'
                : t.type === 'warning' ? 'var(--warning)'
                : 'var(--primary)'
              }`,
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-md)',
              cursor: 'pointer',
              animation: 'slideIn 0.25s ease',
              fontSize: '0.9rem',
              color: 'var(--text)'
            }}
          >
            <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{icons[t.type] || icons.info}</span>
            <span style={{ lineHeight: 1.5 }}>{t.message}</span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </ToastContext.Provider>
  )
}

export default Toast

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import * as cartApi from '../api/cart'
import { showToast } from '../components/Toast'

const CartContext = createContext(null)

function extractCartItems(res) {
  const payload = res?.data?.data
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.cart)) return payload.cart
  if (Array.isArray(res?.data?.cart)) return res.data.cart
  return []
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [cartLoading, setCartLoading] = useState(false)

  // Computed values
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0)
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + (item.price || item.product?.price || 0) * (item.quantity || 1),
    0
  )

  const fetchCart = useCallback(async () => {
    setCartLoading(true)
    try {
      const res = await cartApi.getCart()
      setCartItems(extractCartItems(res))
    } catch (err) {
      console.error('Failed to fetch cart:', err)
    } finally {
      setCartLoading(false)
    }
  }, [])

  // Load cart (and sync guest local cart on sign-in)
  useEffect(() => {
    if (isAuthenticated) {
      const syncAndFetch = async () => {
        try {
          const guestRaw = localStorage.getItem('cart')
          const guestItems = guestRaw ? JSON.parse(guestRaw) : []
          if (Array.isArray(guestItems) && guestItems.length > 0) {
            for (const g of guestItems) {
              const pid = g.product?._id || g._id
              if (pid) {
                await cartApi.addToCart(pid, g.quantity || 1).catch(() => {})
              }
            }
            localStorage.removeItem('cart')
          }
        } catch {
          // ignore localStorage parse errors
        }
        await fetchCart()
      }
      syncAndFetch()
    } else {
      try {
        const stored = localStorage.getItem('cart')
        setCartItems(stored ? JSON.parse(stored) : [])
      } catch {
        setCartItems([])
      }
    }
  }, [isAuthenticated, fetchCart])

  const saveLocalCart = (items) => {
    localStorage.setItem('cart', JSON.stringify(items))
  }

  const addToCart = useCallback(async (product, quantity = 1) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.addToCart(product._id, quantity)
        setCartItems(extractCartItems(res))
        showToast(`Added "${product.name}" to cart`, 'success')
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not add item to cart', 'error')
        throw err
      }
    } else {
      setCartItems(prev => {
        const existing = prev.find(item => (item.product?._id || item._id) === product._id)
        let updated
        if (existing) {
          updated = prev.map(item => {
            const id = item.product?._id || item._id
            if (id === product._id) {
              return { ...item, quantity: (item.quantity || 1) + quantity }
            }
            return item
          })
        } else {
          updated = [...prev, {
            _id: product._id,
            product,
            name: product.name,
            price: product.price,
            image: product.images?.[0] || '',
            quantity
          }]
        }
        saveLocalCart(updated)
        return updated
      })
      showToast(`Added "${product.name}" to cart`, 'success')
    }
  }, [isAuthenticated])

  const updateQty = useCallback(async (productId, quantity) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.updateCartItem(productId, quantity)
        setCartItems(extractCartItems(res))
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not update quantity', 'error')
        throw err
      }
    } else {
      setCartItems(prev => {
        const updated = prev.map(item => {
          const id = item.product?._id || item._id
          if (id === productId) return { ...item, quantity }
          return item
        }).filter(item => item.quantity > 0)
        saveLocalCart(updated)
        return updated
      })
    }
  }, [isAuthenticated])

  const removeFromCart = useCallback(async (productId) => {
    if (isAuthenticated) {
      try {
        const res = await cartApi.removeFromCart(productId)
        setCartItems(extractCartItems(res))
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to remove item', 'error')
        throw err
      }
    } else {
      setCartItems(prev => {
        const updated = prev.filter(item => (item.product?._id || item._id) !== productId)
        saveLocalCart(updated)
        return updated
      })
    }
  }, [isAuthenticated])

  const clearCart = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await cartApi.clearCart()
      } catch (err) {
        console.error(err)
      }
    }
    localStorage.removeItem('cart')
    setCartItems([])
  }, [isAuthenticated])

  return (
    <CartContext.Provider value={{
      cartItems,
      cartCount,
      cartTotal,
      cartLoading,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      refreshCart: fetchCart
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

export default CartContext

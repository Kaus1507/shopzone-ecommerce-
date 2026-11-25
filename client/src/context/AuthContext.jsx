import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getProfile, updateProfile as updateProfileApi } from '../api/auth'

const AuthContext = createContext(null)

function parseToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('token') || null)
  const [loading, setLoading] = useState(true)

  // On mount: check token expiry
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      const payload = parseToken(storedToken)
      if (payload && payload.exp) {
        const now = Math.floor(Date.now() / 1000)
        if (payload.exp < now) {
          // Token expired
          logout()
          setLoading(false)
          return
        }
      }
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  const login = useCallback((data) => {
    const { token: newToken, user: userData } = data
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(newToken)
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('cart')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((updatedUser) => {
    const merged = { ...user, ...updatedUser }
    localStorage.setItem('user', JSON.stringify(merged))
    setUser(merged)
  }, [user])

  const isAuthenticated = !!token && !!user
  const isAdmin = isAuthenticated && user?.isAdmin === true

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated,
      isAdmin,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export default AuthContext

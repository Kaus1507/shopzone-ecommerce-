import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { login as loginApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import './Login.css'

function Login() {
  const { login, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true })
  }, [isAuthenticated, from, navigate])

  const validate = () => {
    const errs = {}
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email'
    if (!form.password) errs.password = 'Password is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const performLogin = async (credentials) => {
    setApiError('')
    setLoading(true)
    try {
      const res = await loginApi(credentials)
      const data = res.data?.data || res.data
      login({ token: data.token, user: data.user || data })
      toast(`Welcome back, ${data.name || 'Shopper'}!`, 'success')
      navigate(from, { replace: true })
    } catch (err) {
      setApiError(err.response?.data?.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    await performLogin({
      email: form.email.trim().toLowerCase(),
      password: form.password
    })
  }

  const handleDemoFill = (email, password) => {
    setForm({ email, password })
    setErrors({})
    setApiError('')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">ShopZone 🛍️</div>
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">Sign in with your email and password</p>

        {apiError && <div className="auth-error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-input-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className="error-msg">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-accounts-box">
          <p className="demo-accounts-title">Quick Demo Credentials</p>
          <div className="demo-accounts-actions">
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => handleDemoFill('customer@shopzone.com', 'Shop@123')}
            >
              👤 Customer Demo
            </button>
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => handleDemoFill('admin@shopzone.com', 'Admin@123')}
            >
              ⚙️ Admin Demo
            </button>
          </div>
        </div>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  )
}

export default Login

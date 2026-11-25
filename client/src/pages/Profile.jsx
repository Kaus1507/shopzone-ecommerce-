import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProfile, updateProfile } from '../api/auth'
import { useToast } from '../components/Toast'
import Loader from '../components/Loader'
import './Profile.css'

function Profile() {
  const { user, updateUser, login } = useAuth()
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    createdAt: ''
  })

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})
  const [pwErrors, setPwErrors] = useState({})

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const res = await getProfile()
      const data = res.data?.data || res.data
      setProfileData({
        name: data.name || user?.name || '',
        email: data.email || user?.email || '',
        createdAt: data.createdAt || ''
      })
    } catch (err) {
      toast('Failed to load profile details', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleInfoSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!profileData.name.trim()) errs.name = 'Name cannot be empty'
    if (!profileData.email.trim()) errs.email = 'Email cannot be empty'
    else if (!/\S+@\S+\.\S+/.test(profileData.email)) errs.email = 'Enter a valid email'
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      setSaving(true)
      const res = await updateProfile({
        name: profileData.name.trim(),
        email: profileData.email.trim().toLowerCase()
      })
      const updated = res.data?.data || res.data
      if (updated.token) {
        login({ token: updated.token, user: updated })
      } else {
        updateUser(updated)
      }
      toast('Profile updated successfully!', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!passwordData.password) {
      errs.password = 'New password is required'
    } else if (passwordData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters'
    }
    if (passwordData.password !== passwordData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match'
    }
    setPwErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      setSaving(true)
      const res = await updateProfile({
        password: passwordData.password
      })
      const updated = res.data?.data || res.data
      if (updated.token) {
        login({ token: updated.token, user: updated })
      }
      setPasswordData({ password: '', confirmPassword: '' })
      toast('Password changed successfully!', 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to change password', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">
            {profileData.name ? profileData.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="profile-header-info">
            <h1 className="profile-user-name">{profileData.name || 'User'}</h1>
            <p className="profile-user-email">{profileData.email}</p>
            <div className="profile-badges">
              <span className={`badge ${user?.isAdmin ? 'badge-admin' : 'badge-member'}`}>
                {user?.isAdmin ? '👑 Administrator' : '🛍️ Customer'}
              </span>
              {profileData.createdAt && (
                <span className="profile-date">
                  Member since {new Date(profileData.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
          <div className="profile-quick-links">
            <Link to="/orders" className="btn btn-outline">
              📦 View Orders
            </Link>
            {user?.isAdmin && (
              <Link to="/admin" className="btn btn-primary">
                ⚙️ Admin Panel
              </Link>
            )}
          </div>
        </div>

        <div className="profile-grid">
          {/* Personal Information Form */}
          <div className="profile-section-card">
            <h3 className="section-title">Personal Information</h3>
            <p className="section-desc">Update your personal account details</p>

            <form onSubmit={handleInfoSubmit} noValidate>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  placeholder="Your full name"
                />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  placeholder="your.email@example.com"
                />
                {errors.email && <span className="error-msg">{errors.email}</span>}
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Security / Password Form */}
          <div className="profile-section-card">
            <h3 className="section-title">Security & Password</h3>
            <p className="section-desc">Keep your account safe with a strong password</p>

            <form onSubmit={handlePasswordSubmit} noValidate>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={passwordData.password}
                  onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                />
                {pwErrors.password && <span className="error-msg">{pwErrors.password}</span>}
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  placeholder="Re-enter new password"
                />
                {pwErrors.confirmPassword && <span className="error-msg">{pwErrors.confirmPassword}</span>}
              </div>

              <button type="submit" className="btn btn-outline" disabled={saving}>
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile

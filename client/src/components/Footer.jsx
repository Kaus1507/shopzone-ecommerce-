import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">ShopZone 🛍️</Link>
          <p className="footer-tagline">Your one-stop shop for everything you need.</p>
        </div>

        <div className="footer-links-group">
          <h4>Company</h4>
          <Link to="#">About Us</Link>
          <Link to="#">Contact</Link>
          <Link to="#">Careers</Link>
        </div>

        <div className="footer-links-group">
          <h4>Support</h4>
          <Link to="#">FAQ</Link>
          <Link to="#">Shipping Policy</Link>
          <Link to="#">Returns</Link>
        </div>

        <div className="footer-links-group">
          <h4>Legal</h4>
          <Link to="#">Privacy Policy</Link>
          <Link to="#">Terms of Service</Link>
          <Link to="#">Cookie Policy</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {year} ShopZone. All rights reserved.</p>
        <div className="footer-socials">
          <span>🐦 Twitter</span>
          <span>📸 Instagram</span>
          <span>👥 Facebook</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer

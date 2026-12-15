import { Link } from 'react-router-dom'
import ParishLogo from './ParishLogo.jsx'
import './Footer.css'

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-main">
      <Link className="footer-brand" to="/">
        <ParishLogo />
        <span><strong>St. Francis</strong><em>Catholic Church</em><small>Faith • Worship • Service</small></span>
      </Link>
      <div className="footer-links">
        <h2>Quick Links</h2>
        <Link to="/">Home</Link>
        <Link to="/about">About Us</Link>
        <Link to="/mass-services">Mass &amp; Sacraments</Link>
        <Link to="/gallery">Gallery</Link>
      </div>
      <div className="footer-contact">
        <h2>Contact Us</h2>
        <Link to="/contact">⌖ 123 Francis Avenue, Onitsha</Link>
        <a href="tel:+2347012345678">☎ +234 701 234 5678</a>
        <a href="mailto:info@stfrancischurch.org">✉ info@stfrancischurch.org</a>
      </div>
      <div className="footer-social">
        <h2>Follow Us</h2>
        <div><span>f</span><span>▶</span><span>●</span></div>
      </div>
    </div>
    <div className="footer-bottom">
      <span>© 2026 St. Francis Catholic Church. All Rights Reserved.</span>
      <em>Together in Christ</em>
    </div>
  </footer>
)

export default Footer
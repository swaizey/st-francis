import { Link } from 'react-router-dom'
import ParishLogo from './ParishLogo.jsx'
import MobileNav from './Mobile Nav.jsx'
import './SiteHeader.css'

const links = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'about', label: 'About Us⌄', to: '/about' },
  { id: 'mass-services', label: 'Mass & Sacraments⌄', to: '/mass-services' },
  { id: 'parish-life', label: 'Parish Life⌄', to: '/parish-life' },
  { id: 'news', label: 'News & Events⌄', to: '/news-events' },
  { id: 'gallery', label: 'Gallery', to: '/gallery' },
  { id: 'contact', label: 'Contact', to: '/contact' },
]

const SiteHeader = ({ activePage }) => (
  <header className="site-header">
    <div className="utility-bar">
      <span><b>✠</b> Faith <i>•</i> Prayer <i>•</i> Service</span>
      <div className="utility-details">
        <span>⌖ 143 Francis Avenue, Onitsha</span>
        <span>▣ Sun 9:00 AM</span>
        <span aria-label="Facebook">f</span>
        <span aria-label="YouTube">▶</span>
        <span aria-label="WhatsApp">●</span>
      </div>
    </div>
    <nav className="main-nav" aria-label="Main navigation">
      <Link className="church-brand" to="/">
        <ParishLogo className="header-emblem" />
        <span><strong>St. Francis</strong><em>Catholic Church</em></span>
      </Link>
      <div className="nav-links">
        {links.map((link) => (
          <Link
            className={link.id === activePage ? 'active' : undefined}
            key={link.id}
            to={link.id === 'news' ? '/announcements' : link.to}
            aria-current={link.id === activePage ? 'page' : undefined}
          >
            {link.id === 'news' ? 'Announcements' : link.label}
          </Link>
        ))}
        <Link className="donate-link" to="/parishioner-registration">♥ Donate</Link>
      </div>
        <Link className="profile-nav-link" to="/profile" aria-label="Go to profile" title="Profile">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
        </Link>
      <MobileNav />
    </nav>
  </header>
)

export default SiteHeader

import { useState } from 'react'
import { Link } from 'react-router-dom'
import ParishLogo from './ParishLogo.jsx'
import './Mobilenav.css'

const items = [
  ['Home', '/', '⌂'], ['Mass Services', '/mass-services', '▦'],
  ['Prayer Request', '/contact', '♧'], ['Office of the Priest', '/office-hours', '♙'],
  ['Give Online', '/parishioner-registration', '♥'], ['Gallery', '/gallery', '▧'],
  ['Announcements', '/announcements', '⚑'], ['Contact Us', '/contact', '✉'],
]

items.splice(0, items.length,
  ['Home', '/', '⌂'],
  ['About Us', '/about', '✦'],
  ['Mass & Sacraments', '/mass-services', '✝'],
  ['Parish Life', '/parish-life', '❧'],
  ['Announcements', '/announcements', '✉'],
  ['Gallery', '/gallery', '▧'],
  ['Contact', '/contact', '⌖'],
  ['Donate', '/parishioner-registration', '♡'],
)

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  return <>
    <button className="mobile-nav-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><span/><span/><span/></button>
    {open && <div className="mobile-nav-backdrop" onClick={() => setOpen(false)}>
      <nav className="mobile-nav-panel" aria-label="Mobile navigation" onClick={event => event.stopPropagation()}>
        <div className="mobile-nav-heading"><Link to="/" onClick={() => setOpen(false)}><ParishLogo/><span><b>St. Francis</b><b>Catholic Church</b></span></Link><button aria-label="Close navigation" onClick={() => setOpen(false)}>×</button></div>
        <div className="mobile-nav-list">{items.map(([label, to, icon]) => <Link key={label} to={to} onClick={() => setOpen(false)}><span className="mobile-nav-icon">{icon}</span><span>{label}</span><b className="mobile-nav-chevron">›</b></Link>)}</div>
        <Link className="mobile-nav-about" to="/about" onClick={() => setOpen(false)}><span>♜</span>About Our Parish <b>›</b></Link>
        <Link className="mobile-profile-link" to="/profile" onClick={() => setOpen(false)}><span className="mobile-nav-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg></span><span>My Profile</span><b>›</b></Link>
      </nav>
    </div>}
  </>
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getSession } from '../auth.js'
import ParishLogo from './ParishLogo.jsx'
import heroImage from '../assets/homehero.png'
import homeIcon from '../assets/parishlife.png'
import massIcon from '../assets/massschedue.png'
import aboutIcon from '../assets/baptism.png'
import parishLifeIcon from '../assets/sacrament.png'
import contactIcon from '../assets/reconciliation.png'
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
)

const MenuIcon = ({ label }) => {
  const images = {
    Home: homeIcon,
    'About Us': aboutIcon,
    'Mass & Sacraments': massIcon,
    'Parish Life': parishLifeIcon,
    Contact: contactIcon,
  }
  if (images[label]) return <img src={images[label]} alt="" />
  if (label === 'Gallery') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m4 17 5-5 3 3 3-4 5 6" /></svg>
  if (label === 'Announcements') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11v2a2 2 0 0 0 2 2h2l10 5V4L7 9H5a2 2 0 0 0-2 2Z" /><path d="m7 15 2 6h4l-2-5m8-9 2-2m-2 10 2 2" /></svg>
  return <span aria-hidden="true">♥</span>
}

export default function MobileNav({ showAdminDashboard }) {
  const [open, setOpen] = useState(false)
  const session = getSession()
  const isAdmin = showAdminDashboard ?? (
    (session?.user?.role === 'admin' || session?.user?.role === 'super_admin')
    && !session.user.mustChangePassword
  )
  return <>
    <button className="mobile-nav-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><span/><span/><span/></button>
    {open && <div className="mobile-nav-backdrop" onClick={() => setOpen(false)}>
      <nav className="mobile-nav-panel" aria-label="Mobile navigation" onClick={event => event.stopPropagation()}>
        <div className="mobile-nav-heading"><Link to="/" onClick={() => setOpen(false)}><ParishLogo/><span><b>St. Francis</b><b>Catholic Church</b></span></Link><button aria-label="Close navigation" onClick={() => setOpen(false)}>×</button></div>
        <div className="mobile-nav-list">
          {items.map(([label, to]) => <Link key={label} to={to} onClick={() => setOpen(false)}><span className="mobile-nav-icon"><MenuIcon label={label} /></span><span>{label}</span><b className="mobile-nav-chevron">›</b></Link>)}
          {isAdmin && (
            <Link to="/admin" onClick={() => setOpen(false)}>
              <span className="mobile-nav-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="5" rx="1" /><rect x="13" y="10" width="8" height="11" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /></svg></span>
              <span>Admin Dashboard</span>
              <b className="mobile-nav-chevron">›</b>
            </Link>
          )}
        </div>
        <Link className="mobile-nav-about" to="/about" onClick={() => setOpen(false)}><span>♜</span>About Our Parish <b>›</b></Link>
        {isAdmin ? (
          <Link className="mobile-profile-link" to="/profile" onClick={() => setOpen(false)}><span className="mobile-nav-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg></span><span>My Profile</span><b>›</b></Link>
        ) : (
          <Link className="mobile-register-link" to="/parishioner-registration" onClick={() => setOpen(false)}>
            <span className="mobile-register-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0m4-11v8m-4-4h8" /></svg></span>
            <span>Register as a Parishioner</span><b>›</b>
          </Link>
        )}
        <section className="mobile-nav-quote" style={{ '--menu-hero-image': `url(${heroImage})` }}>
          <p>“Together in Christ, we build a welcoming, faith-filled and serving parish.”</p>
        </section>
      </nav>
    </div>}
  </>
}

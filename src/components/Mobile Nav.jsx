import { useState } from 'react'
import { Link } from 'react-router-dom'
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
  ['Donate', '/parishioner-registration', '♡'],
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
  if (label === 'Donate') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12s-5-3.1-5-6.2A2.8 2.8 0 0 1 12 4a2.8 2.8 0 0 1 5 1.8C17 8.9 12 12 12 12Z" /><path d="M2.5 14h4l2 2h5.2l4.7-3.1c1-.7 2 .6 1.1 1.4L14 19H8l-3-2H2.5Z" /><path d="M6.5 14v-2.2a1.6 1.6 0 0 1 3.2 0V14" /></svg>
  return <span aria-hidden="true">♥</span>
}

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  return <>
    <button className="mobile-nav-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><span/><span/><span/></button>
    {open && <div className="mobile-nav-backdrop" onClick={() => setOpen(false)}>
      <nav className="mobile-nav-panel" aria-label="Mobile navigation" onClick={event => event.stopPropagation()}>
        <div className="mobile-nav-heading"><Link to="/" onClick={() => setOpen(false)}><ParishLogo/><span><b>St. Francis</b><b>Catholic Church</b></span></Link><button aria-label="Close navigation" onClick={() => setOpen(false)}>×</button></div>
        <div className="mobile-nav-list">{items.map(([label, to]) => <Link key={label} to={to} onClick={() => setOpen(false)}><span className="mobile-nav-icon"><MenuIcon label={label} /></span><span>{label}</span><b className="mobile-nav-chevron">›</b></Link>)}</div>
        <Link className="mobile-nav-about" to="/about" onClick={() => setOpen(false)}><span>♜</span>About Our Parish <b>›</b></Link>
        <Link className="mobile-profile-link" to="/profile" onClick={() => setOpen(false)}><span className="mobile-nav-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg></span><span>My Profile</span><b>›</b></Link>
        <section className="mobile-nav-quote" style={{ '--menu-hero-image': `url(${heroImage})` }}>
          <p>“Together in Christ, we build a welcoming, faith-filled and serving parish.”</p>
        </section>
      </nav>
    </div>}
  </>
}

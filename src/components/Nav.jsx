import { NavLink } from 'react-router-dom'
import './Nav.css'

const NavIcon = ({ name }) => {
  const paths = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z" />,
    megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="m7 14 2 6h4l-2-5M21 10v4" /></>,
    gallery: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 5-5 3 3 3-4 5 6" /></>,
    people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1ZM16 14a5 5 0 0 1 5 5v1h-4" /></>,
    person: <><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

const Nav = () => {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : undefined}>
        <NavIcon name="home" /><span>Home</span>
      </NavLink>
      <NavLink to="/announcements" className={({ isActive }) => isActive ? 'active' : undefined}>
        <NavIcon name="megaphone" /><span>Announcements</span>
      </NavLink>
      <NavLink to="/gallery" className={({ isActive }) => isActive ? 'active' : undefined}>
        <NavIcon name="gallery" /><span>Gallery</span>
      </NavLink>
      <NavLink to="/societies" className={({ isActive }) => isActive ? 'active' : undefined}>
        <NavIcon name="people" /><span>Societies</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => isActive ? 'active' : undefined}>
        <NavIcon name="person" /><span>Profile</span>
      </NavLink>
    </nav>
  )
}

export default Nav
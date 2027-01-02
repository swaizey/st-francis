import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import { authGet, clearSession, getSession, logout } from '../auth.js'
import './Profile.css'

const ProfileIcon = ({ name }) => {
  const paths = {
    person: <><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" /></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    phone: <path d="M7.1 3.5 9.5 7a2 2 0 0 1-.2 2.5l-1.1 1.1a14 14 0 0 0 5.2 5.2l1.1-1.1a2 2 0 0 1 2.5-.2l3.5 2.4a2 2 0 0 1 .7 2.5l-.7 1.4a2 2 0 0 1-2.1 1.1A19 19 0 0 1 2.1 5.6a2 2 0 0 1 1.1-2.1l1.4-.7a2 2 0 0 1 2.5.7Z" />,
    address: <><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z" /><path d="M9 21v-6h6v6" /></>,
    chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8Z" /><path d="M8 12h8" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15Z" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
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

const Profile = () => {
  const navigate = useNavigate()
  const [session] = useState(getSession)
  const [user, setUser] = useState(session?.user)
  const [failedPictureUrl, setFailedPictureUrl] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!session?.user) return

    authGet('me')
      .then((result) => setUser(result.user))
      .catch((error) => {
        if (error.status === 401) {
          clearSession()
          navigate('/admin/login', { replace: true })
          return
        }
        setNotice(error.message)
      })
  }, [navigate, session])

  const fullName = user?.fullName || 'Parishioner'
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
  const role = user?.role === 'super_admin'
    ? 'Super Administrator'
    : user?.role === 'admin'
      ? 'Administrator'
      : 'Member'

  return (
    <div className="app-shell profile-shell">
      <SiteHeader />
      <main className="profile-page">
      <section className="profile-hero" aria-label="Parish landscape" />

      <header className="profile-identity">
        <div className="profile-avatar" role="img" aria-label={`${fullName} profile picture`}>
          {user?.pictureUrl && failedPictureUrl !== user.pictureUrl ? (
            <img
              src={user.pictureUrl}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setFailedPictureUrl(user.pictureUrl)}
            />
          ) : initials}
        </div>
        <h1>{fullName}</h1>
        <p>{role}</p>
      </header>

      <div className="profile-content">
        <section className="profile-details" aria-labelledby="profile-details-title">
          <div className="profile-details-heading">
            <h2 id="profile-details-title"><ProfileIcon name="person" />My Details</h2>
            <button type="button" className="profile-edit-button" onClick={() => setNotice('Profile editing is not connected yet.')}>
              <ProfileIcon name="edit" />
              <span>Edit Profile</span>
            </button>
          </div>

          <dl className="profile-details-list">
            {user?.email && (
              <div className="profile-detail-row">
                <ProfileIcon name="email" />
                <div><dt>Email Address</dt><dd>{user.email}</dd></div>
              </div>
            )}
            {user?.phone && (
              <div className="profile-detail-row">
                <ProfileIcon name="phone" />
                <div><dt>Phone Number</dt><dd>{user.phone}</dd></div>
              </div>
            )}
          </dl>
        </section>

        <div className="profile-actions">
          <button type="button" className="profile-action" onClick={() => setNotice('Chat is not connected yet.')}>
            <ProfileIcon name="chat" />
            <span className="profile-action-copy"><strong>Chat</strong><small>Get in touch with the parish</small></span>
            <ProfileIcon name="chevron" />
          </button>
          <button
            type="button"
            className="profile-action"
            onClick={async () => {
              try {
                await logout()
                navigate('/admin/login', { replace: true })
              } catch (error) {
                setNotice(error.message)
              }
            }}
          >
            <ProfileIcon name="logout" />
            <span className="profile-action-copy"><strong>Log Out</strong><small>Sign out from your account</small></span>
            <ProfileIcon name="chevron" />
          </button>
        </div>

        {notice && <p className="profile-notice" role="status">{notice}</p>}
      </div>

      </main>
      <Footer />
    </div>
  )
}

export default Profile

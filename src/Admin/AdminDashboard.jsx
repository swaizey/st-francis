import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { getSession, logout } from '../auth.js'
import { loadAdminFamilies, loadAdminRecords } from './adminData.js'
import mobileHeroImage from '../assets/homeheromobile.png'
import './AdminDashboard.css'
import Users from './Users.jsx'
import Societies from './Societies.jsx'
import Activity from './Activity.jsx'
import AnnouncementManagement from './Announcement.jsx'
import Media from './Media.jsx'

const MassSchedule = lazy(() => import('./MassSchedule.jsx'))
const ContactMessages = lazy(() => import('./ContactMessages.jsx'))

const iconPaths = {
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  dashboard: <><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="5" rx="1" /><rect x="13" y="10" width="8" height="11" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v1" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-13 4h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></>,
  megaphone: <><path d="m3 11 18-6v14L3 13v-2Z" /><path d="M7 14v5a2 2 0 0 0 2 2h2l-1-5m10-9v12" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 2Z" /></>,
  chart: <><path d="M4 20v-6h4v6m4 0V9h4v11m4 0V4h4v16" /></>,
  bolt: <path d="m13 2-3 9h7L9 22l2-9H5l8-11Z" />,
  plusPerson: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m5-13v6m-3-3h6" /></>,
  eventAdd: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m9 4v6m-3-3h6" /></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  chevron: <path d="m7 10 5 5 5-5" />,
  check: <path d="m5 12 4 4L19 6" />,
}

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  )
}

const navigation = [
  { label: 'Dashboard', icon: 'dashboard' },
  { label: 'Users and Parishioners', icon: 'people' },
  { label: 'Societies', icon: 'people' },
  { label: 'Parish Activities', icon: 'calendar' },
  { label: 'Announcements and Events', icon: 'megaphone' },
  { label: 'Mass Schedule', icon: 'calendar' },
  { label: 'Contact Messages', icon: 'mail' },
  { label: 'Media', icon: 'image' },
  { label: 'Others', icon: 'settings', expandable: true },
]

const rangeOptions = ['This Month', 'Last 3 Months', 'Last 6 Months']

function growthSeries(registrations, range) {
  const now = new Date()
  const bucketCount = range === 'This Month'
    ? Math.ceil(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() / 7)
    : range === 'Last 3 Months' ? 3 : 6
  const labels = Array.from({ length: bucketCount }, (_, index) => {
    if (range === 'This Month') return `Week ${index + 1}`
    const date = new Date(now.getFullYear(), now.getMonth() - bucketCount + index + 1, 1)
    return date.toLocaleDateString(undefined, { month: 'short' })
  })
  const values = Array(bucketCount).fill(0)

  registrations.forEach((registration) => {
    const createdAt = new Date(registration.createdAt)
    if (Number.isNaN(createdAt.getTime())) return
    let index
    if (range === 'This Month') {
      if (createdAt.getFullYear() !== now.getFullYear() || createdAt.getMonth() !== now.getMonth()) return
      index = Math.floor((createdAt.getDate() - 1) / 7)
    } else {
      const monthOffset = (now.getFullYear() - createdAt.getFullYear()) * 12 + now.getMonth() - createdAt.getMonth()
      if (monthOffset < 0 || monthOffset >= bucketCount) return
      index = bucketCount - monthOffset - 1
    }
    values[index] += 1
  })

  return { values, labels }
}

function GrowthChart({ registrations, range }) {
  const { values, labels } = growthSeries(registrations, range)
  const maximum = Math.max(1, ...values)
  const points = values.map((value, index) => {
    const x = 48 + (index * 615) / Math.max(1, values.length - 1)
    const y = 165 - (value / maximum) * 140
    return { x, y }
  })
  const line = points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  const area = `${line} L ${points[points.length - 1].x} 165 L ${points[0].x} 165 Z`

  return (
    <svg className="growth-chart" viewBox="0 0 690 205" role="img" aria-label={`${range} parish growth chart`}>
      <defs>
        <linearGradient id="growth-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#a51625" stopOpacity=".22" />
          <stop offset="100%" stopColor="#a51625" stopOpacity=".02" />
        </linearGradient>
      </defs>
      {[25, 60, 95, 130, 165].map((y, index) => (
        <g key={y}>
          <line x1="48" y1={y} x2="663" y2={y} className="chart-grid" />
          <text x="30" y={y + 4} className="chart-y-label">{Math.round(maximum * (1 - index / 4))}</text>
        </g>
      ))}
      {points.map(({ x }) => <line key={x} x1={x} y1="25" x2={x} y2="165" className="chart-grid chart-grid-vertical" />)}
      <path d={area} fill="url(#growth-fill)" />
      <path d={line} className="chart-line" />
      {points.map(({ x, y }, index) => (
        <g key={x}>
          <circle cx={x} cy={y} r="4.5" className="chart-point" />
          <text x={x} y="187" className="chart-x-label">{labels[index]}</text>
        </g>
      ))}
    </svg>
  )
}

function AdminDashboard() {
  const navigate = useNavigate()
  const session = getSession()
  const [range, setRange] = useState('This Month')
  const [activePage, setActivePage] = useState('Dashboard')
  const [usersInitialTab, setUsersInitialTab] = useState('Parishioners')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const notificationAnchorRef = useRef(null)
  const adminMenuAnchorRef = useRef(null)
  const [incomingNotifications, setIncomingNotifications] = useState({
    notifications: [],
    loading: true,
    error: '',
  })
  const [dashboardRecords, setDashboardRecords] = useState({
    parishioners: [],
    societies: [],
    activities: [],
    announcements: [],
    familyCount: 0,
    families: [],
  })
  const [dashboardLoading, setDashboardLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminRecords('parishioners', session.token),
      loadAdminRecords('societies', session.token),
      loadAdminRecords('activities', session.token),
      loadAdminRecords('announcements', session.token),
      loadAdminFamilies(session.token, { limit: 5 }),
    ])
      .then(([parishioners, societies, activities, announcements, familyPage]) => {
        if (active) setDashboardRecords({
          parishioners,
          societies,
          activities,
          announcements,
          familyCount: familyPage.total,
          families: familyPage.families,
        })
      })
      .catch((error) => {
        if (active) setNotice(error.message)
      })
      .finally(() => {
        if (active) setDashboardLoading(false)
      })
    return () => {
      active = false
    }
  }, [session.token])

  useEffect(() => {
    let active = true
    const refreshNotifications = async () => {
      try {
        const result = await apiRequest('/api/v1/admin-notifications', { token: session.token })
        if (!Array.isArray(result.notifications) || result.notifications.some((item) => (
          typeof item?.id !== 'string'
          || !['announcement', 'appointment'].includes(item?.type)
          || typeof item?.title !== 'string'
          || typeof item?.detail !== 'string'
          || typeof item?.createdAt !== 'string'
        ))) {
          throw new Error('The server returned an invalid incoming notification list.')
        }
        if (active) {
          setIncomingNotifications({
            notifications: result.notifications,
            loading: false,
            error: '',
          })
        }
      } catch (error) {
        if (active) setIncomingNotifications((current) => ({ ...current, loading: false, error: error.message }))
      }
    }

    void refreshNotifications()
    const intervalId = window.setInterval(refreshNotifications, 30000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [session.token])

  useEffect(() => {
    const closePopoversOnOutsideClick = (event) => {
      if (
        notificationAnchorRef.current?.contains(event.target)
        || adminMenuAnchorRef.current?.contains(event.target)
      ) return
      setNotificationsOpen(false)
      setAdminMenuOpen(false)
    }

    document.addEventListener('pointerdown', closePopoversOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closePopoversOnOutsideClick)
  }, [])

  const incomingRequestCount = incomingNotifications.notifications.length

  const markNotificationRead = async (notification) => {
    try {
      await apiRequest('/api/v1/admin-notifications', {
        method: 'PATCH',
        body: { type: notification.type, id: notification.id, status: 'read' },
        token: session.token,
      })
      setIncomingNotifications((current) => ({
        ...current,
        notifications: current.notifications.filter((item) => (
          item.type !== notification.type || item.id !== notification.id
        )),
      }))
    } catch (error) {
      setIncomingNotifications((current) => ({ ...current, error: error.message }))
    }
  }

  const upcomingActivities = useMemo(() => dashboardRecords.activities
    .filter((record) => {
      const date = new Date(record.data.date || record.data.eventDate || '')
      return !Number.isNaN(date.getTime()) && date >= new Date(new Date().toDateString())
    })
    .sort((a, b) => new Date(a.data.date || a.data.eventDate) - new Date(b.data.date || b.data.eventDate))
    .slice(0, 3), [dashboardRecords.activities])
  const recentRegistrations = useMemo(() => dashboardRecords.parishioners
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5), [dashboardRecords.parishioners])
  const latestAnnouncement = useMemo(() => dashboardRecords.announcements
    .slice()
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0], [dashboardRecords.announcements])

  const selectPage = (label) => {
    if (label === 'Users and Parishioners') setUsersInitialTab('Parishioners')
    setActivePage(label)
    setIsMobileMenuOpen(false)
    if (label === 'Dashboard' || label === 'Users and Parishioners' || label === 'Societies' || label === 'Parish Activities' || label === 'Announcements and Events' || label === 'Mass Schedule' || label === 'Contact Messages' || label === 'Media') setNotice('')
    else setNotice(`${label} management is not connected yet.`)
  }

  const goToPage = (label, initialTab) => {
    if (label === 'Users and Parishioners') setUsersInitialTab(initialTab || 'Parishioners')
    setActivePage(label)
    setIsMobileMenuOpen(false)
  }

  return (
    <div className={`admin-shell${isSidebarCollapsed ? ' sidebar-collapsed' : ''}${isMobileMenuOpen ? ' mobile-menu-open' : ''}`}>
      {isMobileMenuOpen && <button className="admin-scrim" type="button" aria-label="Close navigation" onClick={() => setIsMobileMenuOpen(false)} />}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark"><Icon name="people" size={40} /></div>
          <h2>St Francis of Asisi Parish</h2>
          <p>Admin Panel</p>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navigation.map((item) => (
            <button
              className={`admin-nav-item${activePage === item.label ? ' active' : ''}`}
              key={item.label}
              type="button"
              onClick={() => selectPage(item.label)}
              aria-current={activePage === item.label ? 'page' : undefined}
              title={isSidebarCollapsed ? item.label : undefined}
            >
              <Icon name={item.icon} size={22} />
              <span>{item.label}</span>
              {item.expandable && <Icon className="nav-chevron" name="chevron" size={17} />}
            </button>
          ))}
        </nav>
        <div
          className="admin-sidebar-art"
          style={{
            backgroundImage: `linear-gradient(to top, rgba(121, 23, 34, .9) 0%, rgba(121, 23, 34, .72) 62%, rgba(121, 23, 34, .2) 100%), url(${mobileHeroImage})`,
          }}
          aria-hidden="true"
        />
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="topbar-icon-button menu-toggle"
            aria-label="Toggle navigation"
            onClick={() => {
              setIsSidebarCollapsed((collapsed) => !collapsed)
              setIsMobileMenuOpen((open) => !open)
            }}
          >
            <Icon name="menu" size={24} />
          </button>
          <div className="topbar-actions">
            <div className="topbar-popover-anchor" ref={notificationAnchorRef}>
              <button
                type="button"
                className="topbar-icon-button notification-button"
                aria-label={incomingRequestCount ? `${incomingRequestCount} incoming requests` : 'Incoming requests'}
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((open) => !open)
                  setAdminMenuOpen(false)
                }}
              >
                <Icon name="bell" size={21} />
                {incomingRequestCount > 0 && (
                  <span className="notification-count">{incomingRequestCount > 99 ? '99+' : incomingRequestCount}</span>
                )}
              </button>
              {notificationsOpen && (
                <div className="admin-popover notification-popover" aria-label="Notifications">
                  <strong className="notification-popover-title">Incoming requests</strong>
                  {incomingNotifications.error && <p role="alert">{incomingNotifications.error}</p>}
                  {!incomingNotifications.error && incomingNotifications.loading && <p role="status">Checking for requests…</p>}
                  {!incomingNotifications.loading && !incomingNotifications.error && incomingRequestCount === 0 && (
                    <p>No unread requests.</p>
                  )}
                  {incomingNotifications.notifications.length > 0 && (
                    <ul className="notification-list">
                      {incomingNotifications.notifications.map((notification) => (
                        <li className="notification-item" key={`${notification.type}:${notification.id}`}>
                          <div>
                            <strong>{notification.title}</strong>
                            <p>{notification.detail}</p>
                            <time dateTime={notification.createdAt}>
                              {new Date(notification.createdAt).toLocaleString()}
                            </time>
                          </div>
                          <button
                            type="button"
                            aria-label={`Mark ${notification.title} as read`}
                            onClick={() => markNotificationRead(notification)}
                          >
                            Mark read
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('Announcements and Events')
                      setNotificationsOpen(false)
                    }}
                  >
                    Review incoming requests
                  </button>
                  <strong className="notification-section-title">Parish updates</strong>
                  {upcomingActivities.length > 0 && (
                    <p>Next activity: {upcomingActivities[0].data.title || upcomingActivities[0].data.name}</p>
                  )}
                  {latestAnnouncement && <p>Latest announcement: {latestAnnouncement.data.title}</p>}
                  {upcomingActivities.length === 0 && !latestAnnouncement && <p>No parish updates yet.</p>}
                </div>
              )}
            </div>
            <div className="topbar-popover-anchor" ref={adminMenuAnchorRef}>
              <button
                type="button"
                className="admin-profile-button"
                aria-expanded={adminMenuOpen}
                onClick={() => {
                  setAdminMenuOpen((open) => !open)
                  setNotificationsOpen(false)
                }}
              >
                <span className="profile-avatar"><Icon name="user" size={19} /></span>
                <span>Admin</span>
                <Icon name="chevron" size={16} />
              </button>
              {adminMenuOpen && (
                <div className="admin-popover profile-popover">
                  <strong>{session?.user?.fullName || 'Parish Administrator'}</strong>
                  <button type="button" onClick={() => setNotice('Account settings are not connected yet.')}>Account settings</button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await logout()
                        navigate('/admin/login', { replace: true })
                      } catch (error) {
                        setNotice(error.message)
                      }
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="admin-content">
          {notice && (
            <div className="admin-notice" role="status">
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          {activePage === 'Users and Parishioners' ? (
            <Users onNotice={setNotice} initialTab={usersInitialTab} />
          ) : activePage === 'Societies' ? (
            <Societies onNotice={setNotice} />
          ) : activePage === 'Parish Activities' ? (
            <Activity onNotice={setNotice} />
          ) : activePage === 'Announcements and Events' ? (
            <AnnouncementManagement onNotice={setNotice} />
          ) : activePage === 'Media' ? (
            <Media onNotice={setNotice} />
          ) : activePage === 'Mass Schedule' ? (
            <Suspense fallback={<p className="admin-page-loading" role="status">Loading Mass schedule…</p>}>
              <MassSchedule onNotice={setNotice} />
            </Suspense>
          ) : activePage === 'Contact Messages' ? (
            <Suspense fallback={<p className="admin-page-loading" role="status">Loading contact messages…</p>}>
              <ContactMessages onNotice={setNotice} />
            </Suspense>
          ) : (
            <>
          <div className="dashboard-heading">
            <div>
              <h1>Dashboard</h1>
              <p>Welcome back, {session?.user?.fullName || 'Admin'}!</p>
            </div>
            <label className="range-select">
              <Icon name="calendar" size={17} />
              <select aria-label="Dashboard date range" value={range} onChange={(event) => setRange(event.target.value)}>
                {rangeOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
              <Icon name="chevron" size={16} />
            </label>
          </div>

          <section className="stat-grid" aria-label="Parish summary">
            {[
              { label: 'Total Parishioners', value: dashboardLoading ? '…' : dashboardRecords.parishioners.length.toLocaleString(), icon: 'people', color: 'red' },
              { label: 'Total Families', value: dashboardLoading ? '…' : dashboardRecords.familyCount.toLocaleString(), icon: 'people', color: 'blue' },
              { label: 'Total Societies', value: dashboardLoading ? '…' : dashboardRecords.societies.length.toLocaleString(), icon: 'people', color: 'green' },
              { label: 'Upcoming Activities', value: dashboardLoading ? '…' : upcomingActivities.length.toLocaleString(), icon: 'calendar', color: 'orange' },
              { label: 'Announcements', value: dashboardLoading ? '…' : dashboardRecords.announcements.length.toLocaleString(), icon: 'megaphone', color: 'purple' },
            ].map((stat) => (
              <article className={`stat-card ${stat.color}`} key={stat.label}>
                <span className="stat-icon"><Icon name={stat.icon} size={26} /></span>
                <div className="stat-copy"><strong>{stat.value}</strong><span>{stat.label}</span></div>
                <span className="stat-bars" aria-hidden="true"><i /><i /><i /><i /></span>
              </article>
            ))}
          </section>

          <div className="dashboard-main-grid">
            <section className="panel growth-panel">
              <div className="panel-heading growth-heading">
                <div className="panel-title"><Icon name="chart" size={22} /><h2>Parish Growth Overview</h2></div>
                <div className="chart-range-tabs" role="group" aria-label="Chart range">
                  {rangeOptions.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className={range === option ? 'selected' : ''}
                      aria-pressed={range === option}
                      onClick={() => setRange(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              <GrowthChart registrations={dashboardRecords.parishioners} range={range} />
            </section>

            <section className="panel quick-actions-panel">
              <div className="quick-actions-heading"><Icon name="bolt" size={21} /><h2>Quick Actions</h2></div>
              <div className="quick-actions-list">
                {[
                  { label: 'Add New Parishioner', icon: 'plusPerson' },
                  { label: 'Manage Families', icon: 'people' },
                  { label: 'Create Event', icon: 'eventAdd' },
                  { label: 'Post Announcement', icon: 'megaphone' },
                  { label: 'Upload Media', icon: 'image' },
                ].map((action) => (
                  <button
                    type="button"
                    key={action.label}
                    onClick={() => {
                      if (action.label === 'Manage Families') {
                        goToPage('Users and Parishioners', 'Families')
                        return
                      }
                      goToPage(
                        action.label === 'Add New Parishioner'
                          ? 'Users and Parishioners'
                          : action.label === 'Create Event'
                            ? 'Parish Activities'
                            : action.label === 'Post Announcement'
                              ? 'Announcements and Events'
                              : 'Media',
                      )
                    }}
                  >
                    <Icon name={action.icon} size={21} /><span>{action.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className="dashboard-lower-grid">
            <section className="panel registrations-panel">
              <div className="panel-heading">
                <div className="panel-title"><Icon name="people" size={21} /><h2>Recent Registrations</h2></div>
                <button className="view-all-button" type="button" onClick={() => selectPage('Users and Parishioners')}>View All <Icon name="arrow" size={17} /></button>
              </div>
              <ul className="registration-list">
                {recentRegistrations.map((person) => (
                  <li key={person.id}>
                    <span className="registration-avatar"><Icon name="user" size={17} /></span>
                    <strong>{person.data.fullName}</strong>
                    <time>{new Date(person.createdAt).toLocaleDateString()}</time>
                  </li>
                ))}
                {!dashboardLoading && recentRegistrations.length === 0 && <li>No parishioners registered yet.</li>}
              </ul>
            </section>

            <section className="panel upcoming-panel">
              <div className="panel-heading">
                <div className="panel-title"><Icon name="calendar" size={21} /><h2>Upcoming Events</h2></div>
                <button className="view-all-button" type="button" onClick={() => selectPage('Parish Activities')}>View All <Icon name="arrow" size={17} /></button>
              </div>
              <ul className="upcoming-list">
                {upcomingActivities.map((event) => {
                  const date = new Date(event.data.date || event.data.eventDate)
                  return (
                  <li key={event.id}>
                    <time className="event-date-tile"><span>{date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}</span><strong>{date.getDate()}</strong></time>
                    <span className="event-accent" />
                    <div className="upcoming-event-copy">
                      <strong>{event.data.title || event.data.name}</strong>
                      <span>{event.data.time || 'Time not provided'}</span>
                      <span className="event-place"><span aria-hidden="true">⌖</span> {event.data.location || event.data.venue || 'Location not provided'}</span>
                    </div>
                  </li>
                  )
                })}
                {!dashboardLoading && upcomingActivities.length === 0 && <li>No upcoming activities.</li>}
              </ul>
            </section>

            <section className="panel highlights-panel">
              <div className="panel-heading"><div className="panel-title"><Icon name="star" size={21} /><h2>Parish Highlights</h2></div></div>
              {latestAnnouncement
                ? <div className="dashboard-highlight-copy"><h3>{latestAnnouncement.data.title}</h3><p>{latestAnnouncement.data.description}</p></div>
                : <p className="dashboard-highlight-copy">No parish announcements yet.</p>}
            </section>
          </div>

          <section className="panel dashboard-families-panel">
            <div className="panel-heading">
              <div className="panel-title"><Icon name="people" size={21} /><h2>Recent Families</h2></div>
              <button
                className="view-all-button"
                type="button"
                onClick={() => goToPage('Users and Parishioners', 'Families')}
              >
                View All <Icon name="arrow" size={17} />
              </button>
            </div>
            <div className="dashboard-family-list">
              {dashboardRecords.families.map((family) => (
                <article className="dashboard-family-card" key={family.id}>
                  <strong>{family.familyName}</strong>
                  <span>{family.members.length} {family.members.length === 1 ? 'member' : 'members'}</span>
                  <p>
                    {family.members.slice(0, 3).map((member) => member.name).join(', ')
                      || 'No family members listed'}
                    {family.members.length > 3 ? ` +${family.members.length - 3} more` : ''}
                  </p>
                </article>
              ))}
              {!dashboardLoading && dashboardRecords.families.length === 0 && (
                <p className="dashboard-families-empty">No families registered yet.</p>
              )}
              {dashboardLoading && <p className="dashboard-families-empty">Loading families…</p>}
            </div>
          </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard

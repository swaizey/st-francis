import { useMemo, useState } from 'react'
import missalImage from '../assets/gallery1.png'
import rosaryImage from '../assets/gallery2.png'
import choirImage from '../assets/Festive Choir Singing in Church.png'
import bishopImage from '../assets/gallery1.png'
import './Activity.css'

const activities = [
  { id: 1, title: 'Parish Retreat', date: 'Dec 14, 2026', month: 'December', time: '8:00 AM – 4:00 PM', location: 'Parish Hall', status: 'Upcoming', image: missalImage },
  { id: 2, title: 'Rosary Procession', date: 'Dec 21, 2026', month: 'December', time: '6:00 PM – 7:00 PM', location: 'Church Grounds', status: 'Upcoming', image: rosaryImage },
  { id: 3, title: 'Christmas Mass', date: 'Dec 25, 2026', month: 'December', time: '9:00 AM – 12:00 PM', location: 'Main Church', status: 'Upcoming', image: choirImage },
  { id: 4, title: 'Healing Mass', date: 'Dec 28, 2026', month: 'December', time: '7:00 AM – 9:00 AM', location: 'Main Church', status: 'Ongoing', image: bishopImage },
  { id: 5, title: 'Youth Day', date: 'Jan 10, 2027', month: 'January', time: '9:00 AM – 12:00 PM', location: 'Parish Hall', status: 'Planned', image: choirImage },
  { id: 6, title: 'New Year Thanksgiving', date: 'Jan 01, 2027', month: 'January', time: '10:00 AM – 12:00 PM', location: 'Main Church', status: 'Upcoming', image: missalImage },
  { id: 7, title: 'Parish Council Meeting', date: 'Nov 22, 2026', month: 'November', time: '2:00 PM – 4:00 PM', location: 'Parish Office', status: 'Completed', image: bishopImage },
  { id: 8, title: 'All Saints Day Mass', date: 'Nov 01, 2026', month: 'November', time: '9:00 AM – 11:00 AM', location: 'Main Church', status: 'Completed', image: missalImage },
  { id: 9, title: 'Harvest Thanksgiving', date: 'Oct 18, 2026', month: 'October', time: '8:00 AM – 12:00 PM', location: 'Main Church', status: 'Completed', image: choirImage },
  { id: 10, title: 'Family Prayer Day', date: 'Oct 04, 2026', month: 'October', time: '3:00 PM – 5:00 PM', location: 'Parish Hall', status: 'Completed', image: rosaryImage },
  { id: 11, title: 'Parish Cleanup', date: 'Sep 19, 2026', month: 'September', time: '7:00 AM – 10:00 AM', location: 'Church Grounds', status: 'Completed', image: bishopImage },
  { id: 12, title: 'Catechist Formation', date: 'Sep 06, 2026', month: 'September', time: '1:00 PM – 3:00 PM', location: 'Parish Hall', status: 'Completed', image: missalImage },
]

const iconPaths = {
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m4 4h.01M8 18h.01M12 14h.01M16 14h.01" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v1" /></>,
  add: <path d="M12 5v14m-7-7h14" />,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
  back: <><path d="M19 12H5m6 6-6-6 6-6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  trash: <><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
}

function ActivityIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function exportCsv(rows) {
  const headers = ['Activity', 'Date', 'Time', 'Location', 'Status']
  const values = rows.map((activity) => [activity.title, activity.date, activity.time, activity.location, activity.status])
  const csv = [headers, ...values]
    .map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'parish-activities.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function Activity({ onNotice }) {
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [monthFilter, setMonthFilter] = useState('All Months')
  const [page, setPage] = useState(1)
  const [upcomingStart, setUpcomingStart] = useState(0)
  const pageSize = 5
  const months = useMemo(() => [...new Set(activities.map((activity) => activity.month))], [])
  const filteredActivities = activities.filter((activity) => (
    (statusFilter === 'All Status' || activity.status === statusFilter)
    && (monthFilter === 'All Months' || activity.month === monthFilter)
  ))
  const pageCount = Math.max(1, Math.ceil(filteredActivities.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleActivities = filteredActivities.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const upcomingActivities = activities.filter((activity) => activity.status !== 'Completed')
  const upcomingVisible = upcomingActivities.slice(upcomingStart, upcomingStart + 4)
  const summary = [
    { label: 'Total Activities', value: activities.length, icon: 'calendar', color: 'red' },
    { label: 'Completed', value: 8, icon: 'check', color: 'green' },
    { label: 'Upcoming', value: 3, icon: 'clock', color: 'orange' },
    { label: 'Ongoing', value: 1, icon: 'people', color: 'purple' },
  ]

  const updateStatusFilter = (value) => {
    setStatusFilter(value)
    setPage(1)
  }

  const updateMonthFilter = (value) => {
    setMonthFilter(value)
    setPage(1)
  }

  const showActivityNotice = (message) => onNotice(`${message} is not connected yet.`)

  return (
    <section className="activity-management">
      <div className="activity-management-heading">
        <div className="activity-management-title">
          <ActivityIcon name="calendar" size={42} />
          <div>
            <h1>Parish Activities</h1>
            <p>Manage parish activities and programmes</p>
          </div>
        </div>
        <button className="activity-add-button" type="button" onClick={() => showActivityNotice('Activity creation')}>
          <ActivityIcon name="add" size={20} />Add Activity
        </button>
      </div>

      <section className="stat-grid activity-stat-grid" aria-label="Activity summary">
        {summary.map((stat) => (
          <article className={`stat-card ${stat.color}`} key={stat.label}>
            <span className="stat-icon"><ActivityIcon name={stat.icon} size={27} /></span>
            <div className="stat-copy"><strong>{stat.value}</strong><span>{stat.label}</span></div>
            <span className="stat-bars" aria-hidden="true"><i /><i /><i /><i /></span>
          </article>
        ))}
      </section>

      <section className="upcoming-activities-panel panel" aria-label="Upcoming activities">
        <header className="activity-section-header">
          <div><ActivityIcon name="calendar" size={21} /><h2>Upcoming Activities</h2></div>
          <button type="button" onClick={() => document.getElementById('all-activities')?.scrollIntoView({ behavior: 'smooth' })}>
            View All <ActivityIcon name="arrow" size={17} />
          </button>
        </header>
        <div className="upcoming-activities-content">
          <button
            className="activity-carousel-arrow previous"
            type="button"
            aria-label="Previous activities"
            disabled={upcomingStart === 0}
            onClick={() => setUpcomingStart((current) => Math.max(0, current - 1))}
          >
            <ActivityIcon name="back" size={19} />
          </button>
          <div className="upcoming-activity-list">
            {upcomingVisible.map((activity) => {
              const [month, day] = activity.date.split(' ')
              return (
                <article className="upcoming-activity-card" key={activity.id}>
                  <div className="upcoming-activity-image">
                    <img src={activity.image} alt="" />
                    <time><span>{month.replace(',', '').toUpperCase()}</span><strong>{day.replace(',', '')}</strong></time>
                  </div>
                  <div className="upcoming-activity-copy">
                    <h3>{activity.title}</h3>
                    <p><ActivityIcon name="clock" size={14} />{activity.time}</p>
                    <p><span className="activity-location-marker" aria-hidden="true">●</span>{activity.location}</p>
                    <button type="button" onClick={() => showActivityNotice(`Details for ${activity.title}`)}>
                      View Details <ActivityIcon name="arrow" size={15} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
          <button
            className="activity-carousel-arrow next"
            type="button"
            aria-label="Next activities"
            disabled={upcomingStart + 4 >= upcomingActivities.length}
            onClick={() => setUpcomingStart((current) => Math.min(upcomingActivities.length - 4, current + 1))}
          >
            <ActivityIcon name="arrow" size={19} />
          </button>
        </div>
      </section>

      <section className="all-activities-panel panel" id="all-activities" aria-label="All parish activities">
        <header className="all-activities-header">
          <div><span className="activity-list-icon">☷</span><h2>All Parish Activities</h2></div>
          <div className="activity-table-controls">
            <label>
              <span className="visually-hidden">Filter by activity status</span>
              <select value={statusFilter} onChange={(event) => updateStatusFilter(event.target.value)}>
                <option>All Status</option>
                <option>Upcoming</option>
                <option>Ongoing</option>
                <option>Planned</option>
                <option>Completed</option>
              </select>
              <ActivityIcon name="chevron" size={15} />
            </label>
            <label>
              <span className="visually-hidden">Filter by activity month</span>
              <select value={monthFilter} onChange={(event) => updateMonthFilter(event.target.value)}>
                <option>All Months</option>
                {months.map((month) => <option key={month}>{month}</option>)}
              </select>
              <ActivityIcon name="chevron" size={15} />
            </label>
            <button type="button" onClick={() => exportCsv(filteredActivities)}><ActivityIcon name="download" size={16} />Export</button>
          </div>
        </header>
        <div className="activity-table-scroll">
          <table className="activity-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Activity Name</th>
                <th scope="col">Date</th>
                <th scope="col">Time</th>
                <th scope="col">Location</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleActivities.map((activity, index) => (
                <tr key={activity.id}>
                  <td>{(currentPage - 1) * pageSize + index + 1}</td>
                  <td className="activity-table-name">{activity.title}</td>
                  <td>{activity.date}</td>
                  <td>{activity.time}</td>
                  <td>{activity.location}</td>
                  <td><span className={`activity-status ${activity.status.toLowerCase()}`}><i />{activity.status}</span></td>
                  <td>
                    <div className="activity-row-actions">
                      <button type="button" aria-label={`View ${activity.title}`} onClick={() => showActivityNotice(`Viewing ${activity.title}`)}><ActivityIcon name="eye" size={16} /></button>
                      <button type="button" aria-label={`Edit ${activity.title}`} onClick={() => showActivityNotice(`Editing ${activity.title}`)}><ActivityIcon name="edit" size={16} /></button>
                      <button type="button" aria-label={`Delete ${activity.title}`} onClick={() => showActivityNotice(`Deleting ${activity.title}`)}><ActivityIcon name="trash" size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleActivities.length === 0 && (
                <tr><td className="activity-empty" colSpan={7}>No activities match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="activity-table-footer">
          <span>Showing {filteredActivities.length ? `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredActivities.length)}` : '0'} of {filteredActivities.length} activities</span>
          <nav className="activity-pagination" aria-label="Activity table pages">
            <button type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>«</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={currentPage === pageNumber ? 'current' : ''}
                aria-current={currentPage === pageNumber ? 'page' : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
            <button type="button" aria-label="Next page" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>»</button>
          </nav>
        </footer>
      </section>
    </section>
  )
}

export default Activity
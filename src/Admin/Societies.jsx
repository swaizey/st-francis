import { useMemo, useState } from 'react'
import './societies.css'

const societyRows = [
  { id: 1, name: 'Legion of Mary', logo: 'LM', description: 'Devotion to Our Lady and evangelization.', president: 'Rev. Fr. Michael Okafor', members: 120, category: 'Devotional', status: 'Active' },
  { id: 2, name: 'Catechism Society', logo: 'C', description: 'Catechesis and faith formation.', president: 'Sr. Mary Uche', members: 85, category: 'Formation', status: 'Active' },
  { id: 3, name: 'Sacred Heart Society', logo: 'SH', description: 'Devotion to the Sacred Heart.', president: 'Deacon John Nwosu', members: 110, category: 'Devotional', status: 'Active' },
  { id: 4, name: 'Holy Rosary Society', logo: 'HR', description: 'Praying the Rosary together.', president: 'Mrs. Grace Eze', members: 95, category: 'Devotional', status: 'Active' },
  { id: 5, name: 'Knights of St. John', logo: 'KJ', description: 'Service and charity.', president: 'Mr. Peter Nwachukwu', members: 130, category: 'Service', status: 'Active' },
  { id: 6, name: 'St. Vincent de Paul', logo: 'SVP', description: 'Helping the needy in our community.', president: 'Mrs. Agnes Okafor', members: 98, category: 'Service', status: 'Active' },
  { id: 7, name: 'Youth Catholic Society', logo: 'YC', description: 'Growing together in faith and friendship.', president: 'David Eze', members: 60, category: 'Youth', status: 'Active' },
  { id: 8, name: 'Catholic Women Organization', logo: 'CWO', description: 'Women serving the Church and community.', president: 'Mrs. Ifeoma Obi', members: 42, category: 'Family', status: 'Active' },
  { id: 9, name: 'Parish Choir', logo: '♪', description: 'Leading the parish in joyful worship.', president: 'Josephine Nnamdi', members: 35, category: 'Music', status: 'Active' },
  { id: 10, name: 'Altar Servers', logo: 'AS', description: 'Serving at the altar with reverence.', president: 'Samuel Uche', members: 25, category: 'Youth', status: 'Active' },
  { id: 11, name: 'Charismatic Renewal', logo: 'CR', description: 'Prayer, praise, and renewal in the Spirit.', president: 'Mr. Paul Chukwu', members: 12, category: 'Prayer', status: 'Active' },
  { id: 12, name: 'St. Anthony Guild', logo: 'SA', description: 'Faithful service in the spirit of St. Anthony.', president: 'Mrs. Rose Eze', members: 8, category: 'Service', status: 'Active' },
]

const iconPaths = {
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v1" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  trophy: <><path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" /></>,
  add: <path d="M12 5v14m-7-7h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  filter: <path d="M4 5h16l-6.5 7.5V19l-3 1v-7.5L4 5Z" />,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  users: <><circle cx="8" cy="8" r="3" /><circle cx="16" cy="8" r="3" /><path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 10 0v1" /></>,
}

function SocietyIcon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function exportCsv(rows) {
  const headers = ['Society Name', 'Description', 'President', 'Members', 'Category', 'Status']
  const values = rows.map((row) => [row.name, row.description, row.president, row.members, row.category, row.status])
  const csv = [headers, ...values]
    .map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'parish-societies.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function Societies({ onNotice }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Societies')
  const [status, setStatus] = useState('All')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 6
  const categories = useMemo(() => [...new Set(societyRows.map((society) => society.category))], [])
  const filteredSocieties = societyRows.filter((society) => {
    const searchText = `${society.name} ${society.description} ${society.president}`.toLowerCase()
    return (
      searchText.includes(search.trim().toLowerCase())
      && (category === 'All Societies' || society.category === category)
      && (status === 'All' || society.status === status)
    )
  })
  const pageCount = Math.max(1, Math.ceil(filteredSocieties.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleSocieties = filteredSocieties.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const firstItem = filteredSocieties.length ? (currentPage - 1) * pageSize + 1 : 0
  const lastItem = Math.min(currentPage * pageSize, filteredSocieties.length)
  const totalMembers = societyRows.reduce((total, society) => total + society.members, 0)

  const updateSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const updateCategory = (value) => {
    setCategory(value)
    setPage(1)
  }

  const updateStatus = (value) => {
    setStatus(value)
    setPage(1)
  }

  return (
    <section className="societies-management">
      <div className="societies-heading">
        <div className="societies-heading-copy">
          <SocietyIcon name="users" size={42} />
          <div>
            <h1>Societies</h1>
            <p>Manage parish societies and their members</p>
          </div>
        </div>
        <button className="societies-add-button" type="button" onClick={() => onNotice('Society creation is not connected yet.')}>
          <SocietyIcon name="add" size={19} /> Add Society
        </button>
      </div>

      <section className="stat-grid societies-stat-grid" aria-label="Societies summary">
        {[
          { label: 'Total Societies', value: societyRows.length, icon: 'people', color: 'red' },
          { label: 'Total Members', value: totalMembers.toLocaleString(), icon: 'users', color: 'green' },
          { label: 'Active Activities', value: '6', icon: 'calendar', color: 'orange' },
          { label: 'Awards/Recognitions', value: '3', icon: 'trophy', color: 'purple' },
        ].map((stat) => (
          <article className={`stat-card ${stat.color}`} key={stat.label}>
            <span className="stat-icon"><SocietyIcon name={stat.icon} size={26} /></span>
            <div className="stat-copy"><strong>{stat.value}</strong><span>{stat.label}</span></div>
            <span className="stat-bars" aria-hidden="true"><i /><i /><i /><i /></span>
          </article>
        ))}
      </section>

      <section className="societies-table-panel panel" aria-label="Parish societies">
        <div className="societies-toolbar">
          <label className="societies-search">
            <SocietyIcon name="search" size={20} />
            <input
              type="search"
              placeholder="Search societies..."
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
          </label>
          <label className="societies-category-filter">
            <span className="visually-hidden">Filter by society category</span>
            <select value={category} onChange={(event) => updateCategory(event.target.value)}>
              <option>All Societies</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
            <span aria-hidden="true">⌄</span>
          </label>
          <div className="societies-filter-wrap">
            <button
              className={`societies-filter-button${filterOpen ? ' selected' : ''}`}
              type="button"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((open) => !open)}
            >
              <SocietyIcon name="filter" size={18} />Filter
            </button>
            {filterOpen && (
              <label className="societies-status-filter">
                Status
                <select value={status} onChange={(event) => updateStatus(event.target.value)}>
                  <option value="All">All statuses</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
            )}
          </div>
          <button className="societies-export-button" type="button" onClick={() => exportCsv(filteredSocieties)}>
            <SocietyIcon name="download" size={18} />Export
          </button>
        </div>

        <div className="societies-table-scroll">
          <table className="societies-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Society Name</th>
                <th scope="col">Logo</th>
                <th scope="col">Description</th>
                <th scope="col">President</th>
                <th scope="col">Members</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSocieties.map((society, index) => (
                <tr key={society.id}>
                  <td>{(currentPage - 1) * pageSize + index + 1}</td>
                  <td className="society-name-cell">{society.name}</td>
                  <td><span className={`society-logo society-logo-${society.id}`}>{society.logo}</span></td>
                  <td className="society-description-cell">{society.description}</td>
                  <td>
                    <span className="society-president">
                      <span className={`society-president-avatar avatar-${(society.id % 4) + 1}`}>{society.president.split(' ').filter((part) => !part.endsWith('.')).slice(-2).map((part) => part[0]).join('')}</span>
                      <span>{society.president}</span>
                    </span>
                  </td>
                  <td><span className="society-members"><SocietyIcon name="people" size={14} />{society.members}</span></td>
                  <td><span className={`society-status ${society.status.toLowerCase()}`}><i />{society.status}</span></td>
                  <td>
                    <div className="society-row-actions">
                      <button type="button" aria-label={`View ${society.name}`} onClick={() => onNotice(`Viewing ${society.name} is not connected yet.`)}><SocietyIcon name="eye" size={16} /></button>
                      <button type="button" aria-label={`Edit ${society.name}`} onClick={() => onNotice(`Editing ${society.name} is not connected yet.`)}><SocietyIcon name="edit" size={16} /></button>
                      <button type="button" aria-label={`More actions for ${society.name}`} onClick={() => onNotice(`More actions for ${society.name} are not connected yet.`)}><SocietyIcon name="more" size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleSocieties.length === 0 && (
                <tr><td className="societies-empty" colSpan="8">No societies match your search and filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="societies-table-footer">
          <span>Showing {firstItem}–{lastItem} of {filteredSocieties.length} societies</span>
          <nav className="societies-pagination" aria-label="Society table pages">
            <button type="button" aria-label="First page" disabled={currentPage === 1} onClick={() => setPage(1)}>«</button>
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
            <button type="button" aria-label="Last page" disabled={currentPage === pageCount} onClick={() => setPage(pageCount)}>»</button>
          </nav>
        </div>
      </section>
    </section>
  )
}

export default Societies
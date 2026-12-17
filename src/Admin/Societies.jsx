import { useEffect, useMemo, useState } from 'react'
import { getSession } from '../auth.js'
import { loadAdminRecords } from './adminData.js'
import RecordEditorModal from './RecordEditorModal.jsx'
import { downloadReportImages, printReport } from './reportExport.js'
import './societies.css'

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
  const headers = ['Society Name', 'Description', 'Executives', 'Members', 'Category', 'Status']
  const values = rows.map((row) => [
    row.name,
    row.description,
    row.executives.map((executive) => `${executive.role}: ${executive.name}${executive.phone ? ` (${executive.phone})` : ''}`).join('; '),
    row.members,
    row.category,
    row.status,
  ])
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

const societyFields = [
  { name: 'name', label: 'Society name', required: true, maxLength: 160 },
  { name: 'logo', label: 'Logo initials', maxLength: 12 },
  { name: 'category', label: 'Category', maxLength: 100 },
  { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
  { name: 'executives', label: 'Executives', type: 'executives', wide: true },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, maxLength: 2000 },
]

function Societies({ onNotice }) {
  const session = getSession()
  const [records, setRecords] = useState([])
  const [parishioners, setParishioners] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Societies')
  const [status, setStatus] = useState('All')
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingSociety, setEditingSociety] = useState(null)
  const pageSize = 6
  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminRecords('societies', session.token),
      loadAdminRecords('parishioners', session.token),
    ])
      .then(([societyRecords, parishionerRecords]) => {
        if (active) {
          setRecords(societyRecords)
          setParishioners(parishionerRecords)
        }
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onNotice, session.token])

  const societyRows = useMemo(() => records.map(({ id, data }) => {
    const name = data.name || data.title || ''
    const logo = data.logo || name.split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 3).toUpperCase()
    const members = parishioners.filter(({ data: person }) => Array.isArray(person.societies) && person.societies.includes(name)).length
    const executives = Array.isArray(data.executives)
      ? data.executives
        .filter((executive) => executive && typeof executive === 'object')
        .map((executive) => ({
          role: typeof executive.role === 'string' ? executive.role : '',
          name: typeof executive.name === 'string' ? executive.name : '',
          phone: typeof executive.phone === 'string' ? executive.phone : '',
        }))
      : data.president
        ? [{ role: 'President', name: data.president, phone: '' }]
        : []
    return {
      id,
      name,
      logo,
      description: data.description || '',
      executives,
      members,
      category: data.category || 'Uncategorized',
      status: data.status || 'Not set',
    }
  }), [records, parishioners])
  const categories = useMemo(() => [...new Set(societyRows.map((society) => society.category))], [societyRows])
  const filteredSocieties = societyRows.filter((society) => {
    const executiveText = society.executives.map((executive) => `${executive.role} ${executive.name} ${executive.phone}`).join(' ')
    const searchText = `${society.name} ${society.description} ${executiveText}`.toLowerCase()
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
  const totalMembers = parishioners.filter(({ data }) => Array.isArray(data.societies) && data.societies.length > 0).length

  const exportSocietyReport = (format) => {
    const report = {
      title: 'Parish Societies',
      filename: 'parish-societies',
      columns: [
        { label: 'Society', weight: 1.1 },
        { label: 'Category', weight: .8 },
        { label: 'Description', weight: 1.6 },
        { label: 'Executives', weight: 1.5 },
        { label: 'Members', weight: .6 },
        { label: 'Status', weight: .7 },
      ],
      rows: societyRows.map((society) => [
        society.name,
        society.category,
        society.description || 'No description provided',
        society.executives.map((executive) => (
          `${executive.role || 'Role not set'}: ${executive.name || 'Name not set'}${executive.phone ? ` (${executive.phone})` : ''}`
        )).join('\n') || 'No executives assigned',
        society.members,
        society.status,
      ]),
    }

    try {
      if (format === 'pdf') {
        printReport(report)
        onNotice('Print-ready societies report opened. Choose Save as PDF in the print dialog.')
      } else {
        const pages = downloadReportImages(report)
        onNotice(`Societies exported as ${pages} image page${pages === 1 ? '' : 's'}.`)
      }
    } catch (error) {
      onNotice(`Could not export societies: ${error.message}`)
    }
  }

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
        <button className="societies-add-button" type="button" onClick={() => {
          setEditingSociety(null)
          setEditorOpen(true)
        }}>
          <SocietyIcon name="add" size={19} /> Add Society
        </button>
      </div>

      <section className="stat-grid societies-stat-grid" aria-label="Societies summary">
        {[
          { label: 'Total Societies', value: loading ? '…' : societyRows.length.toLocaleString(), icon: 'people', color: 'red' },
          { label: 'Parishioners in Societies', value: loading ? '…' : totalMembers.toLocaleString(), icon: 'users', color: 'green' },
          { label: 'Categories', value: loading ? '…' : categories.length.toLocaleString(), icon: 'calendar', color: 'orange' },
          { label: 'Total Parishioners', value: loading ? '…' : parishioners.length.toLocaleString(), icon: 'trophy', color: 'purple' },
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
          <div className="societies-export-actions" aria-label="Export all societies">
            <button className="societies-export-button" type="button" onClick={() => exportCsv(filteredSocieties)}>
              <SocietyIcon name="download" size={18} />CSV
            </button>
            <button className="societies-export-button" type="button" disabled={loading} onClick={() => exportSocietyReport('pdf')}>PDF</button>
            <button className="societies-export-button" type="button" disabled={loading} onClick={() => exportSocietyReport('image')}>Images</button>
          </div>
        </div>

        <div className="society-card-grid">
          {loading ? (
            <p className="societies-empty">Loading societies…</p>
          ) : visibleSocieties.map((society, index) => {
            const record = records.find((item) => item.id === society.id)
            return (
              <article
                className="society-card"
                key={society.id}
                role="button"
                tabIndex={0}
                aria-label={`Edit ${society.name}`}
                onClick={() => {
                  setEditingSociety(record)
                  setEditorOpen(true)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setEditingSociety(record)
                    setEditorOpen(true)
                  }
                }}
              >
                <div className="society-card-heading">
                  <span className={`society-logo society-logo-${(index % 5) + 2}`}>{society.logo}</span>
                  <div><h3>{society.name}</h3><span>{society.category}</span></div>
                  <span className={`society-status ${society.status.toLowerCase()}`}><i />{society.status}</span>
                </div>
                <p className="society-card-description">{society.description || 'No description provided.'}</p>
                <div className="society-card-footer">
                  <div className="society-card-executives">
                    <strong>Executives</strong>
                    {society.executives.length > 0 ? society.executives.map((executive, executiveIndex) => (
                      <span className="society-card-executive" key={`${executive.role}-${executive.name}-${executiveIndex}`}>
                        <b>{executive.role || 'Role not set'}</b>
                        <span>{executive.name || 'Name not set'}</span>
                        {executive.phone && <span>{executive.phone}</span>}
                      </span>
                    )) : <span className="society-no-executives">No executives assigned</span>}
                  </div>
                  <span className="society-members"><SocietyIcon name="people" size={14} />{society.members} members</span>
                  <SocietyIcon name="edit" size={16} />
                </div>
              </article>
            )
          })}
          {!loading && visibleSocieties.length === 0 && (
            <p className="societies-empty">No societies match your search and filters.</p>
          )}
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
      {editorOpen && (
        <RecordEditorModal
          resource="societies"
          record={editingSociety}
          title="Society"
          fields={societyFields}
          onClose={() => {
            setEditorOpen(false)
            setEditingSociety(null)
          }}
          onSaved={(updatedRecord) => {
            setRecords((current) => editingSociety
              ? current.map((record) => record.id === updatedRecord.id ? updatedRecord : record)
              : [updatedRecord, ...current])
            setEditorOpen(false)
            setEditingSociety(null)
            onNotice(editingSociety ? 'Society details updated.' : 'Society added successfully.')
          }}
        />
      )}
    </section>
  )
}

export default Societies
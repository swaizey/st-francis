import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, apiUrl } from '../api.js'
import { authGet, getSession } from '../auth.js'
import { loadAdminFamilies, loadAdminRecords } from './adminData.js'
import RecordEditorModal from './RecordEditorModal.jsx'
import { downloadReportImages, printReport } from './reportExport.js'
import './Users.css'

const iconPaths = {
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v1" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  add: <path d="M12 5v14m-7-7h14" />,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
  trash: <><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
}

function UsersIcon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

const managementTabs = [
  { label: 'Parishioners', icon: 'people' },
  { label: 'Families', icon: 'people' },
  { label: 'Pastoral Team', icon: 'star' },
  { label: 'Users', icon: 'user' },
]

const tableColumns = {
  Parishioners: [
    { key: 'name', label: 'Full Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'familyName', label: 'Family' },
    { key: 'society', label: 'Societies' },
    { key: 'origin', label: 'State / LGA' },
    { key: 'date', label: 'Registration Date' },
  ],
  'Pastoral Team': [
    { key: 'name', label: 'Full Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'position', label: 'Position' },
  ],
  Users: [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'createdAt', label: 'Created' },
  ],
}

const parishionerFields = [
  { name: 'fullName', label: 'Full name', required: true, maxLength: 160 },
  { name: 'phone', label: 'Phone', type: 'tel', maxLength: 40 },
  { name: 'familyName', label: 'Family name', maxLength: 160 },
  { name: 'maritalStatus', label: 'Marital status', type: 'select', options: ['Single', 'Married'] },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { name: 'roleInFamily', label: 'Role in family', maxLength: 80 },
  { name: 'houseAddress', label: 'House address', wide: true, maxLength: 240 },
  { name: 'stateOfOrigin', label: 'State of origin', maxLength: 120 },
  { name: 'localGovernmentArea', label: 'Local government area', maxLength: 120 },
  { name: 'societies', label: 'Societies', type: 'list', wide: true, maxLength: 500 },
  { name: 'sacramentsReceived', label: 'Sacraments received', type: 'list', wide: true, maxLength: 500 },
]

const pastoralTeamFields = [
  { name: 'name', label: 'Full name', required: true, maxLength: 160 },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, maxLength: 40 },
  { name: 'teamRole', label: 'Role', type: 'select', options: ['Pastoral Team', 'Group Leader'], required: true },
  { name: 'position', label: 'Position', required: true, maxLength: 120 },
  { name: 'imageId', label: 'Portrait image', type: 'image', wide: true },
]

function Users({ onNotice, initialTab = 'Parishioners' }) {
  const session = getSession()
  const isSuperAdmin = session?.user?.role === 'super_admin'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [search, setSearch] = useState('')
  const [societyFilter, setSocietyFilter] = useState('All Societies')
  const [accounts, setAccounts] = useState([])
  const [parishionerRecords, setParishionerRecords] = useState([])
  const [familyRecords, setFamilyRecords] = useState([])
  const [teamRecords, setTeamRecords] = useState([])
  const [recordsLoading, setRecordsLoading] = useState(true)
  const [accountsLoading, setAccountsLoading] = useState(isSuperAdmin)
  const [editingParishioner, setEditingParishioner] = useState(null)
  const [teamEditor, setTeamEditor] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!deleteTarget) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        setDeleteTarget(null)
        setDeleteError('')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteTarget, deleting])

  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminRecords('parishioners', session?.token),
      loadAdminRecords('users', session?.token),
      loadAdminFamilies(session?.token),
    ])
      .then(([parishioners, teamMembers, families]) => {
        if (active) {
          setParishionerRecords(parishioners)
          setTeamRecords(teamMembers)
          setFamilyRecords(families)
        }
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
      .finally(() => {
        if (active) setRecordsLoading(false)
      })
    return () => {
      active = false
    }
  }, [onNotice, session?.token])

  useEffect(() => {
    if (!isSuperAdmin) return
    let active = true
    authGet('users', session.token)
      .then((result) => {
        if (active) setAccounts(result.users)
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
      .finally(() => {
        if (active) setAccountsLoading(false)
      })
    return () => {
      active = false
    }
  }, [isSuperAdmin, onNotice, session?.token])

  const parishionerRows = useMemo(() => parishionerRecords.map(({ id, data, createdAt }) => ({
    id,
    name: data.fullName || 'Unnamed parishioner',
    phone: data.phone || '',
    familyName: data.familyName || '',
    society: Array.isArray(data.societies) ? data.societies.join(', ') : '',
    origin: [data.stateOfOrigin, data.localGovernmentArea].filter(Boolean).join(' / '),
    date: createdAt ? new Date(createdAt).toLocaleDateString() : '',
    maritalStatus: data.maritalStatus || '',
    address: data.houseAddress || '',
  })), [parishionerRecords])
  const familyRows = useMemo(() => familyRecords.map((family) => ({
    ...family,
    memberCount: family.members.length,
    date: family.createdAt ? new Date(family.createdAt).toLocaleDateString() : '',
  })), [familyRecords])
  const pastoralTeam = useMemo(() => teamRecords.map(({ id, data }) => ({
    id,
    name: data.fullName || data.name || 'Unnamed team member',
    phone: data.phone || '',
    role: data.teamRole || 'Pastoral Team',
    position: data.position || data.role || '',
    imageId: data.imageId || '',
    imageUrl: data.imageId ? `/api/v1/pastoral-team/${encodeURIComponent(id)}/image` : '',
  })), [teamRecords])
  const accountRows = useMemo(() => accounts.map((account) => ({
    id: account.id,
    name: account.fullName,
    email: account.email,
    phone: account.phone || '',
    role: account.role.replace('_', ' '),
    accountRole: account.role,
    createdAt: account.createdAt ? new Date(account.createdAt).toLocaleDateString() : '',
  })), [accounts])
  const parishionerSocieties = useMemo(() => [...new Set(parishionerRows.flatMap((person) => person.society.split(', ').filter(Boolean)))], [parishionerRows])
  const sourceRows = activeTab === 'Parishioners'
    ? parishionerRows
    : activeTab === 'Families'
      ? familyRows
      : activeTab === 'Pastoral Team'
        ? pastoralTeam
        : accountRows
  const visibleTabs = isSuperAdmin ? managementTabs : managementTabs.filter((tab) => tab.label !== 'Users')
  const rows = sourceRows.filter((row) => {
    const memberSearch = row.members?.map((member) => `${member.name} ${member.relationship}`).join(' ') || ''
    const searchText = `${row.name || ''} ${row.familyName || ''} ${row.email || ''} ${row.phone || ''} ${row.role || ''} ${row.position || ''} ${memberSearch}`.toLowerCase()
    return (
      searchText.includes(search.trim().toLowerCase())
      && (activeTab !== 'Parishioners' || societyFilter === 'All Societies' || row.society.split(', ').includes(societyFilter))
    )
  })
  const columns = tableColumns[activeTab]
  const titleSingular = activeTab === 'Parishioners'
    ? 'parishioner'
    : activeTab === 'Families'
      ? 'family'
      : activeTab === 'Pastoral Team'
        ? 'team member'
        : 'user'
  const exportPeopleReport = (format) => {
    const isFamilies = activeTab === 'Families'
    const report = isFamilies
      ? {
          title: 'Parish Families',
          filename: 'parish-families',
          columns: [
            { label: 'Family Name', weight: 1.2 },
            { label: 'Members', weight: 2 },
            { label: 'Member Count', weight: .7 },
            { label: 'Registered', weight: .8 },
          ],
          rows: familyRows.map((family) => [
            family.familyName,
            family.members.map((member) => `${member.name} (${member.relationship})`).join('\n') || 'No family members listed',
            family.memberCount,
            family.date || 'Date not available',
          ]),
        }
      : {
          title: 'Parishioners',
          filename: 'parishioners',
          columns: [
            { label: 'Full Name', weight: 1.2 },
            { label: 'Phone', weight: 1 },
            { label: 'Family Name', weight: 1.1 },
            { label: 'Societies', weight: 1.3 },
            { label: 'State / LGA', weight: 1.2 },
            { label: 'Registration Date', weight: 1 },
          ],
          rows: parishionerRows.map((person) => [
            person.name,
            person.phone,
            person.familyName || 'Not listed',
            person.society || 'None listed',
            person.origin || 'Not listed',
            person.date || 'Date not available',
          ]),
        }

    try {
      if (format === 'pdf') {
        printReport(report)
        onNotice(`Print-ready ${report.title.toLowerCase()} opened. Choose Save as PDF in the print dialog.`)
      } else {
        const pages = downloadReportImages(report)
        onNotice(`${report.title} exported as ${pages} image page${pages === 1 ? '' : 's'}.`)
      }
    } catch (error) {
      onNotice(`Could not export ${report.title.toLowerCase()}: ${error.message}`)
    }
  }
  const editTeamMember = (member) => {
    const record = teamRecords.find((item) => item.id === member.id)
    if (!record) {
      onNotice('This pastoral team member could not be loaded for editing.')
      return
    }
    setTeamEditor({
      record: {
        ...record,
        data: {
          ...record.data,
          name: member.name,
          phone: member.phone,
          teamRole: member.role,
          position: member.position,
        },
      },
    })
  }

  const requestDelete = (type, row) => {
    setDeleteError('')
    setDeleteTarget({ type, id: row.id, name: row.name, imageId: row.imageId || '' })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      if (deleteTarget.type === 'user') {
        await apiRequest(`/api/v1/auth/users/${encodeURIComponent(deleteTarget.id)}`, {
          method: 'DELETE',
          token: session?.token,
        })
        setAccounts((current) => current.filter((account) => account.id !== deleteTarget.id))
        onNotice(`${deleteTarget.name} was deleted.`)
      } else {
        const record = teamRecords.find((item) => item.id === deleteTarget.id)
        await apiRequest(`/api/v1/records/users/${encodeURIComponent(deleteTarget.id)}`, {
          method: 'DELETE',
          token: session?.token,
        })
        setTeamRecords((current) => current.filter((item) => item.id !== deleteTarget.id))

        let notice = `${deleteTarget.name} was deleted from the pastoral team.`
        const imageId = record?.data?.imageId || deleteTarget.imageId
        if (imageId) {
          try {
            await apiRequest(`/api/v1/media/${encodeURIComponent(imageId)}`, {
              method: 'DELETE',
              token: session?.token,
            })
          } catch (cleanupError) {
            notice += ` The portrait could not be removed: ${cleanupError.message}`
          }
        }
        onNotice(notice)
      }
      setDeleteTarget(null)
    } catch (error) {
      setDeleteError(error.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="parishioner-management">
      <div className="management-heading">
        <div className="management-heading-copy">
          <UsersIcon name="people" size={40} />
          <div>
            <h1>Users &amp; Parishioners</h1>
            <p>Manage parishioners, families and pastoral team</p>
          </div>
        </div>
        {activeTab === 'Pastoral Team' ? (
          isSuperAdmin && (
            <button className="add-parishioner-button" type="button" onClick={() => setTeamEditor({ record: null })}>
              <UsersIcon name="add" size={19} /> Add Team Member
            </button>
          )
        ) : activeTab === 'Parishioners' ? (
          <Link className="add-parishioner-button" to="/parishioner-registration">
            <UsersIcon name="add" size={19} /> Add Parishioner
          </Link>
        ) : null}
      </div>

      <div className="management-tabs" role="tablist" aria-label="People management sections">
        {visibleTabs.map((tab) => (
          <button
            key={tab.label}
            id={`management-tab-${tab.label.toLowerCase().replace(' ', '-')}`}
            className={activeTab === tab.label ? 'active' : ''}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.label}
            aria-controls="management-table-panel"
            onClick={() => {
              setActiveTab(tab.label)
              setSearch('')
              setSocietyFilter('All Societies')
            }}
          >
            <UsersIcon name={tab.icon} size={19} />{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'Parishioners' && (
        <section className="pastoral-feature panel">
          <div className="pastoral-feature-heading">
            <div className="panel-title"><UsersIcon name="star" size={21} /><h2>Pastoral Team</h2></div>
            {isSuperAdmin && (
              <button type="button" onClick={() => setActiveTab('Pastoral Team')}>
                <UsersIcon name="edit" size={15} /> Manage Team
              </button>
            )}
          </div>
          <div className="pastoral-feature-list">
            {recordsLoading && <p>Loading pastoral team…</p>}
            {pastoralTeam.map((member, index) => (
              <article className="pastoral-member-card" key={member.id}>
                <span className={`pastoral-member-avatar avatar-${index + 1}`}>
                  {member.imageUrl
                    ? <img src={apiUrl(member.imageUrl)} alt="" />
                    : member.name.split(' ').filter((part) => part.endsWith('.') === false).slice(-2).map((part) => part[0]).join('')}
                </span>
                <span><strong>{member.name}</strong><em>{member.role}</em><small>{member.position}</small><small>{member.phone}</small></span>
              </article>
            ))}
            {!recordsLoading && pastoralTeam.length === 0 && <p>No pastoral team records have been added.</p>}
          </div>
        </section>
      )}

      <section className="management-table-panel panel" id="management-table-panel" role="tabpanel" aria-labelledby={`management-tab-${activeTab.toLowerCase().replace(' ', '-')}`}>
        <div className="management-filters">
          <label className="management-search">
            <UsersIcon name="search" size={20} />
            <input
              type="search"
              placeholder={
                activeTab === 'Parishioners'
                  ? 'Search by name, phone or family...'
                  : activeTab === 'Families'
                    ? 'Search by family or member name...'
                  : activeTab === 'Pastoral Team'
                    ? 'Search by name, phone or position...'
                    : 'Search by name, email or phone...'
              }
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {activeTab === 'Parishioners' && (
            <label className="management-filter">
              <span className="visually-hidden">Filter by society</span>
              <select value={societyFilter} onChange={(event) => setSocietyFilter(event.target.value)}>
                <option>All Societies</option>
                {parishionerSocieties.map((society) => <option key={society}>{society}</option>)}
              </select>
              <UsersIcon name="chevron" size={16} />
            </label>
          )}
          <button className="management-search-button" type="button" onClick={() => setSearch(search.trim())}>
            <UsersIcon name="search" size={18} />Search
          </button>
          {(activeTab === 'Parishioners' || activeTab === 'Families') && (
            <div className="management-report-actions" aria-label={`${activeTab} exports`}>
              <button type="button" disabled={recordsLoading} onClick={() => exportPeopleReport('pdf')}>Export PDF</button>
              <button type="button" disabled={recordsLoading} onClick={() => exportPeopleReport('image')}>Export Images</button>
            </div>
          )}
        </div>

        {activeTab === 'Families' ? (
          <div className="family-card-grid">
            {recordsLoading ? (
              <p className="management-empty">Loading families…</p>
            ) : rows.map((family) => (
              <article className="family-card" key={family.id}>
                <header>
                  <span className="family-card-icon"><UsersIcon name="people" size={21} /></span>
                  <div>
                    <h2>{family.familyName}</h2>
                    <p>{family.memberCount} {family.memberCount === 1 ? 'member' : 'members'}</p>
                  </div>
                </header>
                <ul>
                  {family.members.map((member, index) => (
                    <li key={`${family.id}-${member.name}-${member.relationship}-${index}`}>
                      <strong>{member.name}</strong>
                      <span>{member.relationship}</span>
                    </li>
                  ))}
                  {family.members.length === 0 && <li className="family-card-empty">No family members listed.</li>}
                </ul>
                <small>Registered {family.date || 'date not available'}</small>
              </article>
            ))}
            {!recordsLoading && rows.length === 0 && (
              <p className="management-empty">No families match this search.</p>
            )}
          </div>
        ) : activeTab === 'Parishioners' ? (
          <div className="parishioner-card-grid">
            {recordsLoading ? (
              <p className="management-empty">Loading parishioners…</p>
            ) : rows.map((row, index) => {
              const record = parishionerRecords.find((item) => item.id === row.id)
              const initials = row.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
              return (
                <article
                  className="parishioner-card"
                  key={row.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Edit parishioner ${row.name}`}
                  onClick={() => setEditingParishioner(record)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setEditingParishioner(record)
                    }
                  }}
                >
                  <div className="parishioner-card-heading">
                    <span className={`management-person-avatar avatar-${(index % 4) + 1}`}>{initials}</span>
                    <span><strong>{row.name}</strong><small>{row.phone || 'Phone not provided'}</small></span>
                    <UsersIcon name="edit" size={18} />
                  </div>
                  <dl>
                    <div><dt>Family</dt><dd>{row.familyName || 'Not listed'}</dd></div>
                    <div><dt>Societies</dt><dd>{row.society || 'None listed'}</dd></div>
                    <div><dt>State / LGA</dt><dd>{row.origin || 'Not listed'}</dd></div>
                    <div><dt>Registered</dt><dd>{row.date || 'Date not available'}</dd></div>
                    {row.address && <div className="parishioner-card-address"><dt>Address</dt><dd>{row.address}</dd></div>}
                  </dl>
                  <span className="management-status">{row.maritalStatus || 'Parishioner'}</span>
                </article>
              )
            })}
            {!recordsLoading && rows.length === 0 && (
              <p className="management-empty">No parishioners match these filters.</p>
            )}
          </div>
        ) : (
        <div className="management-table-scroll">
          <table className="management-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                {columns.map((column) => <th scope="col" key={column.key}>{column.label}</th>)}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeTab === 'Pastoral Team' && recordsLoading ? (
                <tr><td className="management-empty" colSpan={columns.length + 2}>Loading pastoral team…</td></tr>
              ) : activeTab === 'Users' && accountsLoading ? (
                <tr><td className="management-empty" colSpan={columns.length + 2}>Loading users…</td></tr>
              ) : rows.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.key === 'name' ? (
                        <span className="management-person">
                              <span className={`management-person-avatar avatar-${(index % 4) + 1}`}>
                                {activeTab === 'Pastoral Team' && row.imageUrl
                                  ? <img src={apiUrl(row.imageUrl)} alt="" />
                                  : row.name.split(' ').slice(0, 2).map((part) => part[0]).join('')}
                              </span>
                          <strong>{row.name}</strong>
                        </span>
                      ) : row[column.key]}
                    </td>
                  ))}
                  <td>
                    {activeTab === 'Pastoral Team' ? (
                      isSuperAdmin && (
                        <div className="management-row-actions">
                          <button type="button" aria-label={`Edit ${row.name}`} onClick={() => editTeamMember(row)}><UsersIcon name="edit" size={16} /></button>
                          <button className="management-delete-button" type="button" aria-label={`Delete ${row.name}`} onClick={() => requestDelete('team', row)}><UsersIcon name="trash" size={16} /></button>
                        </div>
                      )
                    ) : (
                      <div className="management-row-actions">
                        <button type="button" aria-label={`View ${row.name}`} onClick={() => onNotice(`Viewing ${row.name} is not connected yet.`)}><UsersIcon name="eye" size={16} /></button>
                        <button type="button" aria-label={`Edit ${row.name}`} onClick={() => onNotice(`Editing ${row.name} is not connected yet.`)}><UsersIcon name="edit" size={16} /></button>
                        <button type="button" aria-label={`More actions for ${row.name}`} onClick={() => onNotice(`More actions for ${row.name} are not connected yet.`)}><UsersIcon name="more" size={17} /></button>
                        {isSuperAdmin && row.accountRole !== 'super_admin' && row.id !== session?.user?.id && (
                          <button className="management-delete-button" type="button" aria-label={`Delete ${row.name}`} onClick={() => requestDelete('user', row)}><UsersIcon name="trash" size={16} /></button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !(activeTab === 'Pastoral Team' && recordsLoading) && !(activeTab === 'Users' && accountsLoading) && (
                <tr><td className="management-empty" colSpan={columns.length + 2}>No {titleSingular}s match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        )}
        <div className="management-table-footer">
          <span>Showing {rows.length ? `1–${rows.length}` : '0'} of {rows.length} {titleSingular}{rows.length === 1 ? '' : 's'}</span>
          <div className="management-pagination" aria-label="Pagination">
            <button type="button" disabled aria-label="Previous page">‹</button>
            <button type="button" className="current-page" aria-current="page">1</button>
            <button type="button" disabled aria-label="Next page">›</button>
          </div>
        </div>
      </section>
      {editingParishioner && (
        <RecordEditorModal
          resource="parishioners"
          record={editingParishioner}
          title="Parishioner"
          fields={parishionerFields}
          onClose={() => setEditingParishioner(null)}
          onSaved={(updatedRecord) => {
            setParishionerRecords((current) => current.map((record) => record.id === updatedRecord.id ? updatedRecord : record))
            setEditingParishioner(null)
            onNotice('Parishioner details updated.')
          }}
        />
      )}
      {teamEditor && (
        <RecordEditorModal
          resource="users"
          record={teamEditor.record}
          title="Pastoral Team Member"
          fields={pastoralTeamFields}
          onClose={() => setTeamEditor(null)}
          onSaved={(updatedRecord) => {
            const previousImageId = teamEditor.record?.data?.imageId
            setTeamRecords((current) => teamEditor.record
              ? current.map((record) => record.id === updatedRecord.id ? updatedRecord : record)
              : [updatedRecord, ...current])
            setTeamEditor(null)
            onNotice('Pastoral team member saved.')
            if (previousImageId && previousImageId !== updatedRecord.data.imageId) {
              apiRequest(`/api/v1/media/${encodeURIComponent(previousImageId)}`, {
                method: 'DELETE',
                token: session?.token,
              }).catch((error) => onNotice(`The member was saved, but the previous portrait could not be removed: ${error.message}`))
            }
          }}
        />
      )}
      {deleteTarget && (
        <div
          className="delete-confirmation-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setDeleteTarget(null)
              setDeleteError('')
            }
          }}
        >
          <section
            className="delete-confirmation-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-confirmation-title"
            aria-describedby="delete-confirmation-description"
          >
            <h2 id="delete-confirmation-title">Delete {deleteTarget.type === 'user' ? 'user' : 'pastoral team member'}?</h2>
            <p id="delete-confirmation-description">
              This will permanently delete <strong>{deleteTarget.name}</strong>. This action cannot be undone.
            </p>
            {deleteError && <p className="delete-confirmation-error" role="alert">{deleteError}</p>}
            <footer>
              <button
                type="button"
                className="delete-confirmation-cancel"
                autoFocus
                disabled={deleting}
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError('')
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirmation-submit"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  )
}

export default Users

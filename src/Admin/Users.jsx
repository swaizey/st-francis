import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { authGet, authRequest, getSession } from '../auth.js'
import { loadAdminRecords } from './adminData.js'
import './Users.css'

const iconPaths = {
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v1" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  add: <path d="M12 5v14m-7-7h14" />,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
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
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'zone', label: 'Zone' },
    { key: 'status', label: 'Status' },
  ],
  Users: [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role' },
    { key: 'createdAt', label: 'Created' },
  ],
}

function Users({ onNotice }) {
  const session = getSession()
  const isSuperAdmin = session?.user?.role === 'super_admin'
  const [activeTab, setActiveTab] = useState('Parishioners')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Members')
  const [societyFilter, setSocietyFilter] = useState('All Societies')
  const [accounts, setAccounts] = useState([])
  const [parishionerRecords, setParishionerRecords] = useState([])
  const [teamRecords, setTeamRecords] = useState([])
  const [parishionersLoading, setParishionersLoading] = useState(true)
  const [accountsLoading, setAccountsLoading] = useState(isSuperAdmin)
  const [resettingAccount, setResettingAccount] = useState('')
  const [temporaryPassword, setTemporaryPassword] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminRecords('parishioners', session?.token),
      loadAdminRecords('users', session?.token),
    ])
      .then(([parishioners, teamMembers]) => {
        if (active) {
          setParishionerRecords(parishioners)
          setTeamRecords(teamMembers)
        }
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
      .finally(() => {
        if (active) setParishionersLoading(false)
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

  const resetAccountPassword = async (account) => {
    if (!window.confirm(`Reset the password for ${account.fullName}? Their current sessions will be signed out.`)) return

    setResettingAccount(account.id)
    setTemporaryPassword(null)
    try {
      const result = await authRequest('reset-password', { userId: account.id }, session.token)
      setTemporaryPassword({ ...result, fullName: account.fullName })
    } catch (error) {
      onNotice(error.message)
    } finally {
      setResettingAccount('')
    }
  }

  const parishionerRows = useMemo(() => parishionerRecords.map(({ id, data, createdAt }) => ({
    id,
    name: data.fullName,
    phone: data.phone || '',
    familyName: data.familyName || '',
    society: Array.isArray(data.societies) ? data.societies.join(', ') : '',
    origin: [data.stateOfOrigin, data.localGovernmentArea].filter(Boolean).join(' / '),
    date: createdAt ? new Date(createdAt).toLocaleDateString() : '',
    maritalStatus: data.maritalStatus || '',
  })), [parishionerRecords])
  const pastoralTeam = useMemo(() => teamRecords.map(({ id, data }) => ({
    id,
    name: data.fullName || data.name || 'Unnamed team member',
    email: data.email || '',
    phone: data.phone || '',
    role: data.role || '',
    zone: data.zone || '',
    status: data.status || 'Active',
  })), [teamRecords])
  const accountRows = useMemo(() => accounts.map((account) => ({
    id: account.id,
    name: account.fullName,
    email: account.email,
    phone: account.phone || '',
    role: account.role.replace('_', ' '),
    createdAt: account.createdAt ? new Date(account.createdAt).toLocaleDateString() : '',
  })), [accounts])
  const parishionerSocieties = useMemo(() => [...new Set(parishionerRows.flatMap((person) => person.society.split(', ').filter(Boolean)))], [parishionerRows])
  const sourceRows = activeTab === 'Parishioners' ? parishionerRows : activeTab === 'Pastoral Team' ? pastoralTeam : accountRows
  const visibleTabs = isSuperAdmin ? managementTabs : managementTabs.filter((tab) => tab.label !== 'Users')
  const rows = sourceRows.filter((row) => {
    const searchText = `${row.name} ${row.email || ''} ${row.phone} ${row.familyName || ''}`.toLowerCase()
    return (
      searchText.includes(search.trim().toLowerCase())
      && (activeTab !== 'Pastoral Team' || statusFilter === 'All Members' || row.status === statusFilter)
      && (activeTab !== 'Parishioners' || societyFilter === 'All Societies' || row.society.split(', ').includes(societyFilter))
    )
  })
  const columns = tableColumns[activeTab]
  const titleSingular = activeTab === 'Parishioners' ? 'parishioner' : activeTab === 'Pastoral Team' ? 'team member' : 'user'

  return (
    <section className="parishioner-management">
      <div className="management-heading">
        <div className="management-heading-copy">
          <UsersIcon name="people" size={40} />
          <div>
            <h1>Users &amp; Parishioners</h1>
            <p>Manage parishioners and pastoral team</p>
          </div>
        </div>
        <Link className="add-parishioner-button" to="/parishioner-registration">
          <UsersIcon name="add" size={19} /> Add Parishioner
        </Link>
      </div>

      {isSuperAdmin && (
        <section className="admin-role-panel panel" aria-labelledby="admin-role-title">
          <div className="admin-role-heading">
            <div>
              <h2 id="admin-role-title">Administrator accounts</h2>
              <p>Admin accounts are created from the server shell. Password resets require a new sign-in password.</p>
            </div>
            <span>
              {accounts.filter((account) => account.role === 'super_admin').length}/3 super admins
              {'; '}
              {accounts.filter((account) => account.role === 'admin').length}/1 admin
            </span>
          </div>
          {accountsLoading ? (
            <p className="admin-role-empty">Loading accounts…</p>
          ) : (
            <div className="admin-role-list">
              {accounts.map((account) => (
                <div className="admin-role-row" key={account.id}>
                  <span><strong>{account.fullName}</strong><small>{account.email}</small></span>
                  <span className={`admin-role-badge ${account.role}`}>{account.role.replace('_', ' ')}</span>
                  {account.role === 'admin' && (
                    <button
                      type="button"
                      disabled={Boolean(resettingAccount)}
                      onClick={() => resetAccountPassword(account)}
                    >
                      {resettingAccount === account.id ? 'Resetting…' : 'Reset password'}
                    </button>
                  )}
                </div>
              ))}
              {accounts.length === 0 && <p className="admin-role-empty">No registered accounts are available.</p>}
            </div>
          )}
          {temporaryPassword && (
            <div className="temporary-password-notice" role="status">
              <p>
                Temporary password for <strong>{temporaryPassword.fullName}</strong>. Share it securely;
                it is shown only once and must be changed at sign-in.
              </p>
              <code>{temporaryPassword.temporaryPassword}</code>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(temporaryPassword.temporaryPassword)
                    onNotice('Temporary password copied.')
                  } catch {
                    onNotice('Could not copy the temporary password. Please select and copy it manually.')
                  }
                }}
              >
                Copy
              </button>
              <button type="button" onClick={() => setTemporaryPassword(null)}>Dismiss</button>
            </div>
          )}
        </section>
      )}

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
              setStatusFilter('All Members')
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
            <button type="button" onClick={() => onNotice('Pastoral team management is not connected yet.')}>
              <UsersIcon name="edit" size={15} /> Manage Team
            </button>
          </div>
          <div className="pastoral-feature-list">
            {pastoralTeam.map((member, index) => (
              <article className="pastoral-member-card" key={member.id}>
                <span className={`pastoral-member-avatar avatar-${index + 1}`}>{member.name.split(' ').filter((part) => part.endsWith('.') === false).slice(-2).map((part) => part[0]).join('')}</span>
                <span><strong>{member.name}</strong><em>{member.role}</em></span>
              </article>
            ))}
            {pastoralTeam.length === 0 && <p>No pastoral team records have been added.</p>}
          </div>
        </section>
      )}

      <section className="management-table-panel panel" id="management-table-panel" role="tabpanel" aria-labelledby={`management-tab-${activeTab.toLowerCase().replace(' ', '-')}`}>
        <div className="management-filters">
          <label className="management-search">
            <UsersIcon name="search" size={20} />
            <input
              type="search"
            placeholder={activeTab === 'Parishioners' ? 'Search by name, phone or family...' : 'Search by name, email or phone...'}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {activeTab === 'Pastoral Team' && (
            <label className="management-filter">
              <span className="visually-hidden">Filter by member status</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option>All Members</option>
                <option>Active</option>
                <option>Pending</option>
              </select>
              <UsersIcon name="chevron" size={16} />
            </label>
          )}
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
        </div>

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
              {activeTab === 'Parishioners' && parishionersLoading ? (
                <tr><td className="management-empty" colSpan={columns.length + 2}>Loading parishioners…</td></tr>
              ) : rows.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.key === 'name' ? (
                        <span className="management-person">
                          <span className={`management-person-avatar avatar-${(index % 4) + 1}`}>{row.name.split(' ').slice(0, 2).map((part) => part[0]).join('')}</span>
                          <strong>{row.name}</strong>
                        </span>
                      ) : column.key === 'status' ? (
                        <span className={`management-status ${row.status.toLowerCase()}`}>{row.status}</span>
                      ) : row[column.key]}
                    </td>
                  ))}
                  <td>
                    <div className="management-row-actions">
                      <button type="button" aria-label={`View ${row.name}`} onClick={() => onNotice(`Viewing ${row.name} is not connected yet.`)}><UsersIcon name="eye" size={16} /></button>
                      <button type="button" aria-label={`Edit ${row.name}`} onClick={() => onNotice(`Editing ${row.name} is not connected yet.`)}><UsersIcon name="edit" size={16} /></button>
                      <button type="button" aria-label={`More actions for ${row.name}`} onClick={() => onNotice(`More actions for ${row.name} are not connected yet.`)}><UsersIcon name="more" size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && !(activeTab === 'Parishioners' && parishionersLoading) && (
                <tr><td className="management-empty" colSpan={columns.length + 2}>No {titleSingular}s match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="management-table-footer">
          <span>Showing {rows.length ? `1–${rows.length}` : '0'} of {rows.length} {titleSingular}{rows.length === 1 ? '' : 's'}</span>
          <div className="management-pagination" aria-label="Pagination">
            <button type="button" disabled aria-label="Previous page">‹</button>
            <button type="button" className="current-page" aria-current="page">1</button>
            <button type="button" disabled aria-label="Next page">›</button>
          </div>
        </div>
      </section>
    </section>
  )
}

export default Users

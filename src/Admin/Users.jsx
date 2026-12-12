import { useEffect, useState } from 'react'
import { authGet, authRequest, getSession } from '../auth.js'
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

const parishioners = [
  { id: 1, name: 'Chinedu Okafor', email: 'chinedu.okafor@gmail.com', phone: '0803 123 4567', society: 'Legion of Mary', zone: 'Zone A', date: 'Dec 10, 2026', status: 'Active' },
  { id: 2, name: 'Ngozi Eze', email: 'ngozi.eze@gmail.com', phone: '0806 789 0123', society: 'Catechism', zone: 'Zone B', date: 'Dec 08, 2026', status: 'Active' },
  { id: 3, name: 'Ikechukwu Uche', email: 'ikechukwu.uche@gmail.com', phone: '0812 345 6789', society: 'St. Vincent de Paul', zone: 'Zone A', date: 'Dec 05, 2026', status: 'Active' },
  { id: 4, name: 'Amaka Nwosu', email: 'amaka.nwosu@gmail.com', phone: '0703 222 3344', society: 'Sacred Heart', zone: 'Zone C', date: 'Dec 03, 2026', status: 'Active' },
  { id: 5, name: 'Emmanuel Dike', email: 'emmanuel.dike@gmail.com', phone: '0816 555 6677', society: 'Knights of St. John', zone: 'Zone B', date: 'Dec 01, 2026', status: 'Active' },
]

const pastoralTeam = [
  { id: 1, name: 'Rev. Fr. Michael Okafor', email: 'm.okafor@stfrancisparish.org', phone: '0803 111 2233', role: 'Parish Priest', zone: 'Parish Office', status: 'Active' },
  { id: 2, name: 'Sr. Mary Uche', email: 'mary.uche@stfrancisparish.org', phone: '0806 222 3344', role: 'Assistant Parish Priest', zone: 'Parish Office', status: 'Active' },
  { id: 3, name: 'Deacon John Nwosu', email: 'john.nwosu@stfrancisparish.org', phone: '0812 333 4455', role: 'Permanent Deacon', zone: 'Zone A', status: 'Active' },
  { id: 4, name: 'Mrs. Grace Eze', email: 'grace.eze@stfrancisparish.org', phone: '0703 444 5566', role: 'Pastoral Council Chair', zone: 'Zone B', status: 'Active' },
]

const users = [
  { id: 1, name: 'Adaobi Okeke', email: 'adaobi.okeke@gmail.com', phone: '0802 111 2222', role: 'Administrator', lastActive: 'Today, 9:42 AM', status: 'Active' },
  { id: 2, name: 'Peter Nnamdi', email: 'peter.nnamdi@gmail.com', phone: '0805 333 4444', role: 'Content Editor', lastActive: 'Today, 8:16 AM', status: 'Active' },
  { id: 3, name: 'Blessing Eze', email: 'blessing.eze@gmail.com', phone: '0810 555 6666', role: 'Events Manager', lastActive: 'Yesterday', status: 'Active' },
  { id: 4, name: 'Francis Obi', email: 'francis.obi@gmail.com', phone: '0701 777 8888', role: 'Media Manager', lastActive: 'Dec 09, 2026', status: 'Pending' },
  { id: 5, name: 'Theresa Nwankwo', email: 'theresa.nwankwo@gmail.com', phone: '0814 999 0000', role: 'Member', lastActive: 'Dec 08, 2026', status: 'Active' },
]

const managementTabs = [
  { label: 'Parishioners', icon: 'people' },
  { label: 'Pastoral Team', icon: 'star' },
  { label: 'Users', icon: 'user' },
]

const tableColumns = {
  Parishioners: [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'society', label: 'Society' },
    { key: 'zone', label: 'Zone' },
    { key: 'date', label: 'Registration Date' },
    { key: 'status', label: 'Status' },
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
    { key: 'lastActive', label: 'Last Active' },
    { key: 'status', label: 'Status' },
  ],
}

function Users({ onNotice }) {
  const session = getSession()
  const isSuperAdmin = session?.user?.role === 'super_admin'
  const [activeTab, setActiveTab] = useState('Parishioners')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Members')
  const [societyFilter, setSocietyFilter] = useState('All Societies')
  const [zoneFilter, setZoneFilter] = useState('All Zones')
  const [accounts, setAccounts] = useState([])
  const [accountsLoading, setAccountsLoading] = useState(isSuperAdmin)
  const [assigningAccount, setAssigningAccount] = useState('')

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

  const assignAdminRole = async (account) => {
    setAssigningAccount(account.id)
    try {
      await authRequest('admins', { email: account.email }, session.token)
      setAccounts((current) => current.map((item) => (
        item.id === account.id ? { ...item, role: 'admin' } : item
      )))
      onNotice(`Administrator role assigned to ${account.fullName}.`)
    } catch (error) {
      onNotice(error.message)
    } finally {
      setAssigningAccount('')
    }
  }

  const sourceRows = activeTab === 'Parishioners' ? parishioners : activeTab === 'Pastoral Team' ? pastoralTeam : users
  const rows = sourceRows.filter((row) => {
    const searchText = `${row.name} ${row.email} ${row.phone}`.toLowerCase()
    return (
      searchText.includes(search.trim().toLowerCase())
      && (statusFilter === 'All Members' || row.status === statusFilter)
      && (activeTab !== 'Parishioners' || societyFilter === 'All Societies' || row.society === societyFilter)
      && (activeTab !== 'Parishioners' || zoneFilter === 'All Zones' || row.zone === zoneFilter)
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
        <button className="add-parishioner-button" type="button" onClick={() => onNotice('Parishioner registration is not connected yet.')}>
          <UsersIcon name="add" size={19} /> Add Parishioner
        </button>
      </div>

      {isSuperAdmin && (
        <section className="admin-role-panel panel" aria-labelledby="admin-role-title">
          <div className="admin-role-heading">
            <div>
              <h2 id="admin-role-title">Administrator access</h2>
              <p>Assign the single ordinary administrator role to an existing account.</p>
            </div>
            <span>{accounts.filter((account) => account.role === 'admin' || account.role === 'super_admin').length} / 2 admins</span>
          </div>
          {accountsLoading ? (
            <p className="admin-role-empty">Loading accounts…</p>
          ) : (
            <div className="admin-role-list">
              {accounts.map((account) => (
                <div className="admin-role-row" key={account.id}>
                  <span><strong>{account.fullName}</strong><small>{account.email}</small></span>
                  <span className={`admin-role-badge ${account.role}`}>{account.role.replace('_', ' ')}</span>
                  {account.role === 'parishioner' && (
                    <button
                      type="button"
                      disabled={Boolean(assigningAccount) || accounts.some((item) => item.role === 'admin')}
                      onClick={() => assignAdminRole(account)}
                    >
                      {assigningAccount === account.id ? 'Assigning…' : 'Assign admin role'}
                    </button>
                  )}
                </div>
              ))}
              {accounts.length === 0 && <p className="admin-role-empty">No registered accounts are available.</p>}
            </div>
          )}
        </section>
      )}

      <div className="management-tabs" role="tablist" aria-label="People management sections">
        {managementTabs.map((tab) => (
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
              setZoneFilter('All Zones')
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
          </div>
        </section>
      )}

      <section className="management-table-panel panel" id="management-table-panel" role="tabpanel" aria-labelledby={`management-tab-${activeTab.toLowerCase().replace(' ', '-')}`}>
        <div className="management-filters">
          <label className="management-search">
            <UsersIcon name="search" size={20} />
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="management-filter">
            <span className="visually-hidden">Filter by member status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option>All Members</option>
              <option>Active</option>
              <option>Pending</option>
            </select>
            <UsersIcon name="chevron" size={16} />
          </label>
          {activeTab === 'Parishioners' && (
            <>
              <label className="management-filter">
                <span className="visually-hidden">Filter by society</span>
                <select value={societyFilter} onChange={(event) => setSocietyFilter(event.target.value)}>
                  <option>All Societies</option>
                  {[...new Set(parishioners.map((person) => person.society))].map((society) => <option key={society}>{society}</option>)}
                </select>
                <UsersIcon name="chevron" size={16} />
              </label>
              <label className="management-filter">
                <span className="visually-hidden">Filter by zone</span>
                <select value={zoneFilter} onChange={(event) => setZoneFilter(event.target.value)}>
                  <option>All Zones</option>
                  {[...new Set(parishioners.map((person) => person.zone))].map((zone) => <option key={zone}>{zone}</option>)}
                </select>
                <UsersIcon name="chevron" size={16} />
              </label>
            </>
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
              {rows.map((row, index) => (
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
              {rows.length === 0 && (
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

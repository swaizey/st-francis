import { useEffect, useRef, useState } from 'react'
import gallery1 from '../assets/gallery1.png'
import gallery2 from '../assets/gallery2.png'
import gallery3 from '../assets/gallery3.png'
import festiveChoir from '../assets/Festive Choir Singing in Church.png'
import './Media.css'

const initialMedia = [
  { id: 1, title: 'Parish Church Exterior', type: 'Photo', category: 'Parish Life', date: 'Dec 10, 2026', dateValue: '2026-12-10', image: gallery1 },
  { id: 2, title: 'Choir Ministration', type: 'Video', category: 'Liturgy', date: 'Dec 08, 2026', dateValue: '2026-12-08', image: festiveChoir },
  { id: 3, title: 'Holy Mass', type: 'Photo', category: 'Liturgy', date: 'Dec 07, 2026', dateValue: '2026-12-07', image: gallery1 },
  { id: 4, title: 'Parish Bulletin – Dec 2026', type: 'Document', category: 'Documents', format: 'PDF', date: 'Dec 05, 2026', dateValue: '2026-12-05' },
  { id: 5, title: 'Parish Community', type: 'Photo', category: 'Parish Life', date: 'Dec 03, 2026', dateValue: '2026-12-03', image: gallery2 },
  { id: 6, title: 'Christmas Carol 2026', type: 'Video', category: 'Events', date: 'Dec 01, 2026', dateValue: '2026-12-01', image: festiveChoir },
  { id: 7, title: 'Youth Day Celebration', type: 'Photo', category: 'Events', date: 'Nov 28, 2026', dateValue: '2026-11-28', image: gallery3 },
  { id: 8, title: 'Society Activities Report', type: 'Document', category: 'Documents', format: 'DOCX', date: 'Nov 26, 2026', dateValue: '2026-11-26' },
  { id: 9, title: 'Parish Retreat', type: 'Photo', category: 'Events', date: 'Nov 24, 2026', dateValue: '2026-11-24', image: gallery2 },
  { id: 10, title: 'Choir Rehearsal', type: 'Video', category: 'Liturgy', date: 'Nov 22, 2026', dateValue: '2026-11-22', image: festiveChoir },
  { id: 11, title: 'Corpus Christi Celebration', type: 'Photo', category: 'Liturgy', date: 'Nov 20, 2026', dateValue: '2026-11-20', image: gallery1 },
  { id: 12, title: 'Parish Bulletin – Nov 2026', type: 'Document', category: 'Documents', format: 'PDF', date: 'Nov 18, 2026', dateValue: '2026-11-18' },
  { id: 13, title: 'Sunday Mass', type: 'Photo', category: 'Liturgy', date: 'Nov 16, 2026', dateValue: '2026-11-16', image: gallery1 },
  { id: 14, title: 'Parish Feast Day', type: 'Photo', category: 'Events', date: 'Nov 14, 2026', dateValue: '2026-11-14', image: gallery2 },
  { id: 15, title: 'Wedding Blessing', type: 'Photo', category: 'Parish Life', date: 'Nov 12, 2026', dateValue: '2026-11-12', image: gallery1 },
  { id: 16, title: 'Parish Choir Practice', type: 'Video', category: 'Liturgy', date: 'Nov 10, 2026', dateValue: '2026-11-10', image: festiveChoir },
  { id: 17, title: 'Community Outreach', type: 'Photo', category: 'Parish Life', date: 'Nov 08, 2026', dateValue: '2026-11-08', image: gallery2 },
  { id: 18, title: 'Confirmation Day', type: 'Photo', category: 'Liturgy', date: 'Nov 06, 2026', dateValue: '2026-11-06', image: gallery3 },
  { id: 19, title: 'Parish Bulletin – Oct 2026', type: 'Document', category: 'Documents', format: 'PDF', date: 'Oct 31, 2026', dateValue: '2026-10-31' },
  { id: 20, title: 'Altar Servers', type: 'Photo', category: 'Societies', date: 'Oct 28, 2026', dateValue: '2026-10-28', image: gallery1 },
  { id: 21, title: 'Christmas Choir Rehearsal', type: 'Video', category: 'Events', date: 'Oct 24, 2026', dateValue: '2026-10-24', image: festiveChoir },
  { id: 22, title: 'Rosary Procession', type: 'Photo', category: 'Liturgy', date: 'Oct 21, 2026', dateValue: '2026-10-21', image: gallery3 },
  { id: 23, title: 'Pastoral Visit', type: 'Photo', category: 'Parish Life', date: 'Oct 18, 2026', dateValue: '2026-10-18', image: gallery2 },
  { id: 24, title: 'Parish Activities Report', type: 'Document', category: 'Documents', format: 'DOCX', date: 'Oct 15, 2026', dateValue: '2026-10-15' },
]

const mediaTabs = ['All Media', 'Photos', 'Videos', 'Documents']

const iconPaths = {
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  camera: <><path d="M14 4h-4L8 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-4Z" /><circle cx="12" cy="13" r="4" /></>,
  video: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
  document: <><path d="M6 3h8l5 5v13H6z" /><path d="M14 3v6h5M9 13h7m-7 4h7" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  play: <path d="m9 6 10 6-10 6z" />,
  chevron: <path d="m7 10 5 5 5-5" />,
}

function MediaIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function Media({ onNotice }) {
  const [mediaItems, setMediaItems] = useState(initialMedia)
  const [activeTab, setActiveTab] = useState('All Media')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [type, setType] = useState('All Types')
  const [dateRangeOpen, setDateRangeOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const uploadedUrls = useRef([])
  const uploadInput = useRef(null)
  const pageSize = 8
  const categories = [...new Set(mediaItems.map((item) => item.category))]
  const filteredMedia = mediaItems.filter((item) => {
    const searchMatches = `${item.title} ${item.type} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase())
    const tabType = activeTab === 'All Media' ? true : item.type === activeTab.slice(0, -1) || (activeTab === 'Photos' && item.type === 'Photo')
    return (
      searchMatches
      && tabType
      && (category === 'All Categories' || item.category === category)
      && (type === 'All Types' || item.type === type)
      && (!dateFrom || item.dateValue >= dateFrom)
      && (!dateTo || item.dateValue <= dateTo)
    )
  })
  const pageCount = Math.max(1, Math.ceil(filteredMedia.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleMedia = filteredMedia.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const firstItem = filteredMedia.length ? (currentPage - 1) * pageSize + 1 : 0
  const lastItem = Math.min(currentPage * pageSize, filteredMedia.length)

  useEffect(() => () => {
    uploadedUrls.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const updateFilter = (callback, value) => {
    callback(value)
    setPage(1)
  }

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const now = new Date()
    const dateValue = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const date = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    const uploadedItems = files.map((file, index) => {
      const fileType = file.type.startsWith('image/') ? 'Photo' : file.type.startsWith('video/') ? 'Video' : 'Document'
      const image = fileType === 'Document' ? undefined : URL.createObjectURL(file)
      if (image) uploadedUrls.current.push(image)
      return {
        id: `upload-${Date.now()}-${index}`,
        title: file.name,
        type: fileType,
        category: 'Parish Life',
        format: fileType === 'Document' ? file.name.split('.').pop()?.toUpperCase() : undefined,
        date,
        dateValue,
        image,
      }
    })
    setMediaItems((items) => [...uploadedItems, ...items])
    setActiveTab('All Media')
    setCategory('All Categories')
    setType('All Types')
    setDateFrom('')
    setDateTo('')
    setSearch('')
    setPage(1)
    onNotice(`${files.length} media item${files.length === 1 ? '' : 's'} added for this session. Uploads are not saved to the server.`)
    event.target.value = ''
  }

  const handleMediaAction = (action, item) => {
    if (action === 'Download' && item.image?.startsWith('blob:')) {
      const link = document.createElement('a')
      link.href = item.image
      link.download = item.title
      link.click()
      return
    }
    onNotice(`${action} for "${item.title}" is not connected to a media service.`)
  }

  return (
    <section className="media-management">
      <div className="media-management-heading">
        <div className="media-title-copy">
          <MediaIcon name="image" size={40} />
          <div>
            <h1>Media</h1>
            <p>Manage parish media (photos, videos and documents)</p>
          </div>
        </div>
        <label className="media-upload-button">
          <MediaIcon name="upload" size={18} />Upload Media
          <input
            ref={uploadInput}
            type="file"
            accept="image/*,video/*,.pdf,.doc,.docx"
            multiple
            onChange={handleUpload}
          />
        </label>
      </div>

      <div className="media-tabs" role="tablist" aria-label="Media type">
        {mediaTabs.map((tab) => (
          <button
            type="button"
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => updateFilter(setActiveTab, tab)}
          >
            <MediaIcon name={tab === 'All Media' ? 'image' : tab === 'Photos' ? 'camera' : tab === 'Videos' ? 'video' : 'document'} size={18} />
            {tab}
          </button>
        ))}
      </div>

      <div className="media-filters">
        <label className="media-search">
          <MediaIcon name="search" size={20} />
          <input
            type="search"
            placeholder="Search media..."
            value={search}
            onChange={(event) => updateFilter(setSearch, event.target.value)}
          />
        </label>
        <label className="media-select">
          <span className="visually-hidden">Filter by category</span>
          <select value={category} onChange={(event) => updateFilter(setCategory, event.target.value)}>
            <option>All Categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <MediaIcon name="chevron" size={15} />
        </label>
        <label className="media-select">
          <span className="visually-hidden">Filter by media type</span>
          <select value={type} onChange={(event) => updateFilter(setType, event.target.value)}>
            <option>All Types</option>
            <option>Photo</option>
            <option>Video</option>
            <option>Document</option>
          </select>
          <MediaIcon name="chevron" size={15} />
        </label>
        <div className="media-date-control">
          <button type="button" aria-expanded={dateRangeOpen} onClick={() => setDateRangeOpen((open) => !open)}>
            <MediaIcon name="calendar" size={17} />
            {dateFrom || dateTo ? 'Date Range Set' : 'Select Date Range'}
            <MediaIcon name="chevron" size={15} />
          </button>
          {dateRangeOpen && (
            <div className="media-date-popover">
              <label>From<input type="date" value={dateFrom} onChange={(event) => updateFilter(setDateFrom, event.target.value)} /></label>
              <label>To<input type="date" value={dateTo} onChange={(event) => updateFilter(setDateTo, event.target.value)} /></label>
              <button type="button" onClick={() => {
                setDateFrom('')
                setDateTo('')
                setPage(1)
              }}>Clear dates</button>
            </div>
          )}
        </div>
      </div>

      <section className="media-grid" aria-label="Media library">
        {visibleMedia.map((item) => (
          <article className="media-card" key={item.id}>
            <div className={`media-card-preview${item.type === 'Document' ? ' is-document' : ''}`}>
              {item.type === 'Document' ? (
                <div className={`media-document-icon ${item.format === 'PDF' ? 'pdf' : 'word'}`}>
                  <MediaIcon name="document" size={53} />
                  <strong>{item.format === 'PDF' ? 'PDF' : 'W'}</strong>
                </div>
              ) : (
                <img src={item.image} alt="" loading="lazy" />
              )}
              <span className={`media-type-badge ${item.type.toLowerCase()}`}>{item.type}</span>
              {item.type === 'Video' && (
                <button className="media-play-button" type="button" aria-label={`Play ${item.title}`} onClick={() => handleMediaAction('Preview', item)}>
                  <MediaIcon name="play" size={21} />
                </button>
              )}
            </div>
            <div className="media-card-details">
              <h2 title={item.title}>{item.title}</h2>
              <div className="media-card-meta">
                <span><MediaIcon name="calendar" size={14} />{item.date}</span>
                <div className="media-card-actions">
                  <button type="button" aria-label={`View ${item.title}`} onClick={() => handleMediaAction('Preview', item)}><MediaIcon name="eye" size={16} /></button>
                  <button type="button" aria-label={`Download ${item.title}`} onClick={() => handleMediaAction('Download', item)}><MediaIcon name="download" size={16} /></button>
                  <button type="button" aria-label={`More actions for ${item.title}`} onClick={() => handleMediaAction('More actions', item)}><MediaIcon name="more" size={17} /></button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {visibleMedia.length === 0 && <p className="media-empty">No media matches your search or filters.</p>}
      </section>

      <footer className="media-pagination-footer">
        <span>Showing {firstItem}–{lastItem} of {filteredMedia.length} media</span>
        <nav className="media-pagination" aria-label="Media pages">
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
  )
}

export default Media

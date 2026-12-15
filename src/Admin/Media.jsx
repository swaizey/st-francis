import { useEffect, useMemo, useState } from 'react'
import { apiBlob, apiRequest, apiUpload } from '../api.js'
import { getSession } from '../auth.js'
import { loadAdminMedia } from './adminData.js'
import './Media.css'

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

function mediaType(item) {
  if (item.contentType.startsWith('image/')) return 'Photo'
  if (item.contentType.startsWith('video/')) return 'Video'
  return 'Document'
}

function MediaThumbnail({ item, token, onNotice }) {
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl = ''
    apiBlob(item.url, token)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob)
        if (active) setImageUrl(objectUrl)
        else URL.revokeObjectURL(objectUrl)
      })
      .catch((error) => {
        if (active) onNotice(error.message)
      })
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [item.url, onNotice, token])

  return imageUrl
    ? <img src={imageUrl} alt="" loading="lazy" />
    : <div className="media-image-placeholder">Loading image…</div>
}

function Media({ onNotice }) {
  const session = getSession()
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('All Media')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [type, setType] = useState('All Types')
  const [dateRangeOpen, setDateRangeOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

  useEffect(() => {
    let active = true
    loadAdminMedia(session.token)
      .then((items) => {
        if (active) setMediaItems(items)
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

  const categories = useMemo(() => [...new Set(mediaItems.map((item) => item.category))], [mediaItems])
  const filteredMedia = useMemo(() => mediaItems.filter((item) => {
    const itemType = mediaType(item)
    const createdAt = new Date(item.createdAt)
    const dateValue = Number.isNaN(createdAt.getTime()) ? '' : createdAt.toISOString().slice(0, 10)
    const searchMatches = `${item.filename} ${itemType} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase())
    const tabType = activeTab === 'All Media'
      || (activeTab === 'Photos' && itemType === 'Photo')
      || (activeTab === 'Videos' && itemType === 'Video')
      || (activeTab === 'Documents' && itemType === 'Document')
    return searchMatches
      && tabType
      && (category === 'All Categories' || item.category === category)
      && (type === 'All Types' || itemType === type)
      && (!dateFrom || dateValue >= dateFrom)
      && (!dateTo || dateValue <= dateTo)
  }), [activeTab, category, dateFrom, dateTo, mediaItems, search, type])
  const pageCount = Math.max(1, Math.ceil(filteredMedia.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleMedia = filteredMedia.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const firstItem = filteredMedia.length ? (currentPage - 1) * pageSize + 1 : 0
  const lastItem = Math.min(currentPage * pageSize, filteredMedia.length)

  const updateFilter = (callback, value) => {
    callback(value)
    setPage(1)
  }

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    setUploading(true)
    let uploadedCount = 0
    try {
      for (const file of files) {
        const uploaded = await apiUpload('/api/v1/media', file, 'Parish Life', session.token)
        setMediaItems((items) => [uploaded, ...items])
        uploadedCount += 1
      }
      setActiveTab('All Media')
      setCategory('All Categories')
      setType('All Types')
      setDateFrom('')
      setDateTo('')
      setSearch('')
      setPage(1)
      onNotice(`${uploadedCount} media item${uploadedCount === 1 ? '' : 's'} uploaded to parish storage.`)
    } catch (error) {
      onNotice(error.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const handleMediaAction = async (action, item) => {
    if (action === 'Delete') {
      if (!window.confirm(`Delete "${item.filename}" from parish storage?`)) return
      try {
        await apiRequest(`/api/v1/media/${encodeURIComponent(item.id)}`, { method: 'DELETE', token: session.token })
        setMediaItems((items) => items.filter((media) => media.id !== item.id))
        onNotice(`"${item.filename}" was deleted.`)
      } catch (error) {
        onNotice(error.message)
      }
      return
    }

    let previewWindow = null
    try {
      if (action === 'Preview') previewWindow = window.open('about:blank', '_blank')
      const blob = await apiBlob(item.url, session.token)
      const objectUrl = URL.createObjectURL(blob)
      if (action === 'Preview' && previewWindow) {
        previewWindow.location.href = objectUrl
      } else {
        const link = document.createElement('a')
        link.href = objectUrl
        link.download = item.filename
        link.click()
      }
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    } catch (error) {
      previewWindow?.close()
      onNotice(error.message)
    }
  }

  return (
    <section className="media-management">
      <div className="media-management-heading">
        <div className="media-title-copy">
          <MediaIcon name="image" size={40} />
          <div>
            <h1>Media</h1>
            <p>Manage parish media stored in R2</p>
          </div>
        </div>
        <label className={`media-upload-button${uploading ? ' is-uploading' : ''}`}>
          <MediaIcon name="upload" size={18} />{uploading ? 'Uploading…' : 'Upload Media'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm,video/quicktime,.pdf,.doc,.docx"
            multiple
            disabled={uploading}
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
        {visibleMedia.map((item) => {
          const itemType = mediaType(item)
          const format = item.filename.split('.').pop()?.toUpperCase() || ''
          const itemDate = new Date(item.createdAt)
          const date = Number.isNaN(itemDate.getTime())
            ? 'Date not available'
            : itemDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
          return (
            <article className="media-card" key={item.id}>
              <div className={`media-card-preview${itemType === 'Document' ? ' is-document' : ''}`}>
                {itemType === 'Document' ? (
                  <div className={`media-document-icon ${format === 'PDF' ? 'pdf' : 'word'}`}>
                    <MediaIcon name="document" size={53} />
                    <strong>{format === 'PDF' ? 'PDF' : format}</strong>
                  </div>
                ) : itemType === 'Photo' ? (
                  <MediaThumbnail item={item} token={session.token} onNotice={onNotice} />
                ) : (
                  <div className="media-image-placeholder"><MediaIcon name="video" size={38} /></div>
                )}
                <span className={`media-type-badge ${itemType.toLowerCase()}`}>{itemType}</span>
                {itemType === 'Video' && (
                  <button className="media-play-button" type="button" aria-label={`Play ${item.filename}`} onClick={() => handleMediaAction('Preview', item)}>
                    <MediaIcon name="play" size={21} />
                  </button>
                )}
              </div>
              <div className="media-card-details">
                <h2 title={item.filename}>{item.filename}</h2>
                <div className="media-card-meta">
                  <span><MediaIcon name="calendar" size={14} />{date}</span>
                  <div className="media-card-actions">
                    <button type="button" aria-label={`View ${item.filename}`} onClick={() => handleMediaAction('Preview', item)}><MediaIcon name="eye" size={16} /></button>
                    <button type="button" aria-label={`Download ${item.filename}`} onClick={() => handleMediaAction('Download', item)}><MediaIcon name="download" size={16} /></button>
                    <button type="button" aria-label={`Delete ${item.filename}`} onClick={() => handleMediaAction('Delete', item)}><MediaIcon name="more" size={17} /></button>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
        {loading && <p className="media-empty">Loading media…</p>}
        {!loading && visibleMedia.length === 0 && <p className="media-empty">No media matches your search or filters.</p>}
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

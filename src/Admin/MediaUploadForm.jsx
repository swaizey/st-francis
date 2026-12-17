import { useState } from 'react'
import { apiUpload } from '../api.js'
import './MediaUploadForm.css'

const galleryCategories = [
  'Church Life',
  'Liturgical Celebrations',
  'Events',
  'Community Outreach',
]
const maximumFileSize = 20 * 1024 * 1024

function MediaUploadForm({ token, onClose, onUploaded }) {
  const [selectedFiles, setSelectedFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const fileInput = form.elements.namedItem('images')
    const files = fileInput?.files ? Array.from(fileInput.files) : []
    const title = String(formData.get('title') || '').trim()
    const description = String(formData.get('description') || '').trim()
    const category = String(formData.get('category') || 'Church Life')
    const eventDate = String(formData.get('eventDate') || '')

    if (!files.length) {
      setError('Select at least one image to upload.')
      return
    }
    const oversizedFile = files.find((file) => file.size > maximumFileSize)
    if (oversizedFile) {
      setError(`${oversizedFile.name} exceeds the 20 MiB per-image limit.`)
      return
    }

    setUploading(true)
    setError('')
    const uploadedItems = []
    for (const file of files) {
      try {
        const uploaded = await apiUpload('/api/v1/media', file, category, token, {
          title,
          description,
          eventDate,
        })
        uploadedItems.push(uploaded)
      } catch (uploadError) {
        if (uploadedItems.length) onUploaded(uploadedItems)
        const completed = uploadedItems.length
          ? `${uploadedItems.length} image${uploadedItems.length === 1 ? '' : 's'} uploaded before the error. `
          : ''
        setError(`${completed}${file.name}: ${uploadError.message}`)
        setUploading(false)
        return
      }
    }

    onUploaded(uploadedItems)
    onClose()
  }

  return (
    <div className="media-upload-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !uploading) onClose()
    }}>
      <section
        className="media-upload-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-upload-title"
      >
        <header>
          <div>
            <p>PUBLIC GALLERY</p>
            <h2 id="media-upload-title">Upload images</h2>
          </div>
          <button type="button" aria-label="Close upload form" disabled={uploading} onClick={onClose}>×</button>
        </header>
        <form onSubmit={handleSubmit}>
          <label>
            Image title
            <input name="title" type="text" maxLength="160" required />
          </label>
          <label>
            Description
            <textarea name="description" rows="3" maxLength="2000" required />
          </label>
          <div className="media-upload-form-row">
            <label>
              Gallery category
              <select name="category" defaultValue="Church Life">
                {galleryCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label>
              Event date <span>(optional)</span>
              <input name="eventDate" type="date" />
            </label>
          </div>
          <label className="media-upload-file-field">
            Images
            <input
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              required
              onChange={(event) => {
                setSelectedFiles(Array.from(event.currentTarget.files || []))
                setError('')
              }}
            />
            <small>Choose multiple JPEG, PNG, GIF, or WebP images. Maximum 20 MiB each.</small>
          </label>
          {selectedFiles.length > 0 && (
            <p className="media-upload-selected">{selectedFiles.length} image{selectedFiles.length === 1 ? '' : 's'} selected</p>
          )}
          {error && <p className="media-upload-error" role="alert">{error}</p>}
          <footer>
            <button type="button" disabled={uploading} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={uploading}>
              {uploading ? 'Uploading…' : selectedFiles.length ? `Upload ${selectedFiles.length} image${selectedFiles.length === 1 ? '' : 's'}` : 'Upload images'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default MediaUploadForm

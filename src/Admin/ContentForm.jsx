import { useState } from 'react'
import { apiRequest } from '../api.js'
import { getSession } from '../auth.js'
import './ContentForm.css'

const DEFAULT_AUDIENCES = ['All Parishioners', 'Parish Staff', 'Youth', 'Choir']

function ContentForm({ type, audiences = [], savedAudiences = [], onClose, onCreated, onAudienceCreated }) {
  const session = getSession()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selectedAudience, setSelectedAudience] = useState('All Parishioners')
  const audienceOptions = [...new Set([
    ...DEFAULT_AUDIENCES,
    ...audiences.filter((audience) => audience && audience !== 'Other'),
  ])]
  const isAnnouncement = type === 'announcement'
  const title = isAnnouncement ? 'Add Announcement' : 'Create Event'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    const text = (name) => String(formData.get(name) || '').trim()
    const selectedAudience = text('audience')
    const data = isAnnouncement
      ? {
          title: text('title'),
          type: text('type'),
          date: text('date'),
          audience: selectedAudience === 'Other' ? text('customAudience') : selectedAudience,
          status: text('status'),
          priority: text('priority'),
          description: text('description'),
          author: session?.user?.fullName || 'Admin',
        }
      : {
          title: text('title'),
          date: text('date'),
          time: text('time'),
          location: text('location'),
          status: 'Upcoming',
          description: text('description'),
        }

    try {
      if (isAnnouncement) {
        const audienceName = data.audience
        const alreadySaved = savedAudiences.some(
          (audience) => audience.trim().toLowerCase() === audienceName.toLowerCase(),
        )
        if (!alreadySaved) {
          const audienceResult = await apiRequest('/api/v1/records/audiences', {
            method: 'POST',
            body: { name: audienceName },
            token: session?.token,
          })
          if (!audienceResult?.record) throw new Error('The server did not confirm the audience.')
          onAudienceCreated(audienceResult.record)
        }
      }

      const resource = isAnnouncement ? 'announcements' : 'activities'
      const result = await apiRequest(`/api/v1/records/${resource}`, {
        method: 'POST',
        body: data,
        token: session?.token,
      })
      if (!result?.record) throw new Error(`The server did not confirm the ${isAnnouncement ? 'announcement' : 'event'}.`)
      onCreated(result.record)
      onClose()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content-form-backdrop">
      <section className="content-form-dialog" role="dialog" aria-modal="true" aria-labelledby="content-form-title">
        <header className="content-form-heading">
          <div>
            <h2 id="content-form-title">{title}</h2>
            <p>{isAnnouncement ? 'Share an update with the parish.' : 'Add an upcoming parish activity.'}</p>
          </div>
          <button type="button" aria-label="Close form" onClick={onClose} disabled={saving}>×</button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="content-form-fields">
            <label className="content-form-field content-form-field-wide">
              <span>{isAnnouncement ? 'Announcement title' : 'Event title'}</span>
              <input name="title" type="text" maxLength="160" required autoFocus />
            </label>

            {isAnnouncement ? (
              <>
                <label className="content-form-field">
                  <span>Type</span>
                  <select name="type" defaultValue="General">
                    <option>General</option>
                    <option>Notice</option>
                    <option>Event</option>
                  </select>
                </label>
                <label className="content-form-field">
                  <span>Date</span>
                  <input name="date" type="date" required />
                </label>
                <label className="content-form-field">
                  <span>Audience</span>
                  <select name="audience" value={selectedAudience} onChange={(event) => setSelectedAudience(event.target.value)}>
                    {audienceOptions.map((audience) => <option key={audience}>{audience}</option>)}
                    <option>Other</option>
                  </select>
                </label>
                {selectedAudience === 'Other' && (
                  <label className="content-form-field content-form-field-wide">
                    <span>New audience</span>
                    <input name="customAudience" type="text" maxLength="80" required autoFocus />
                  </label>
                )}
                <label className="content-form-field">
                  <span>Priority</span>
                  <select name="priority" defaultValue="General">
                    <option>General</option>
                    <option>Important</option>
                    <option>Urgent</option>
                  </select>
                </label>
                <label className="content-form-field content-form-field-wide">
                  <span>Status</span>
                  <select name="status" defaultValue="Published">
                    <option>Published</option>
                    <option>Draft</option>
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="content-form-field">
                  <span>Date</span>
                  <input name="date" type="date" required />
                </label>
                <label className="content-form-field">
                  <span>Time</span>
                  <input name="time" type="time" required />
                </label>
                <label className="content-form-field content-form-field-wide">
                  <span>Location</span>
                  <input name="location" type="text" maxLength="160" required />
                </label>
              </>
            )}

            <label className="content-form-field content-form-field-wide">
              <span>Description</span>
              <textarea name="description" rows="4" maxLength="2000" required={isAnnouncement} />
            </label>
          </div>

          {error && <p className="content-form-error" role="alert">{error}</p>}

          <footer className="content-form-actions">
            <button type="button" className="content-form-cancel" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="content-form-submit" disabled={saving}>
              {saving ? 'Saving…' : isAnnouncement ? 'Save Announcement' : 'Create Event'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default ContentForm

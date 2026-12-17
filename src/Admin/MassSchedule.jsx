import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { getSession } from '../auth.js'
import { massScheduleIconImages, massScheduleIconOptions } from '../massScheduleIcons.js'
import './MassSchedule.css'

function MassScheduleEditor({ schedule, token, displayOrder, onClose, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selectedIcon, setSelectedIcon] = useState(schedule?.icon || 'calendar')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setSaving(true)
    setError('')
    try {
      const path = `/api/v1/mass-schedule${schedule ? `/${encodeURIComponent(schedule.id)}` : ''}`
      const result = await apiRequest(path, {
        method: schedule ? 'PATCH' : 'POST',
        token,
        body: {
          title: String(formData.get('title') || '').trim(),
          schedule: String(formData.get('schedule') || '').trim(),
          icon: String(formData.get('icon') || 'calendar'),
          displayOrder: Number(formData.get('displayOrder')),
        },
      })
      if (!result?.schedule) throw new Error('The server did not confirm the Mass schedule entry.')
      onSaved(result.schedule)
      onClose()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mass-schedule-modal-backdrop">
      <section className="mass-schedule-modal" role="dialog" aria-modal="true" aria-labelledby="mass-schedule-form-title">
        <header>
          <div>
            <p>MASS &amp; SERVICES</p>
            <h2 id="mass-schedule-form-title">{schedule ? 'Edit schedule' : 'Add schedule'}</h2>
          </div>
          <button type="button" aria-label="Close form" disabled={saving} onClick={onClose}>×</button>
        </header>
        <form onSubmit={handleSubmit}>
          <label>
            Schedule title
            <input name="title" type="text" maxLength="120" required defaultValue={schedule?.title || ''} />
          </label>
          <label>
            Times and details
            <textarea name="schedule" rows="4" maxLength="1000" required defaultValue={schedule?.schedule || ''} />
          </label>
          <div className="mass-schedule-form-row">
            <label>
              Icon
              <div className="mass-schedule-icon-field">
                <select name="icon" value={selectedIcon} onChange={(event) => setSelectedIcon(event.target.value)}>
                  {massScheduleIconOptions.map((icon) => (
                    <option key={icon.value} value={icon.value}>{icon.label}</option>
                  ))}
                </select>
                <span className="mass-schedule-icon-preview">
                  {massScheduleIconImages[selectedIcon]
                    ? <img src={massScheduleIconImages[selectedIcon]} alt="" />
                    : selectedIcon}
                </span>
              </div>
            </label>
            <label>
              Display order
              <input name="displayOrder" type="number" min="0" max="1000" step="1" defaultValue={schedule?.displayOrder ?? displayOrder} required />
            </label>
          </div>
          {error && <p className="mass-schedule-form-error" role="alert">{error}</p>}
          <footer>
            <button type="button" disabled={saving} onClick={onClose}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save schedule'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}

function MassSchedule({ onNotice }) {
  const session = getSession()
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/mass-schedule', { token: session?.token })
      .then((result) => {
        if (!Array.isArray(result.schedules)) throw new Error('The server returned an invalid Mass schedule.')
        if (active) setSchedules(result.schedules)
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message)
          onNotice(loadError.message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onNotice, session?.token])

  const openNewSchedule = () => {
    setEditingSchedule(null)
    setEditorOpen(true)
  }

  const handleDelete = async (schedule) => {
    if (!window.confirm(`Delete "${schedule.title}" from the Mass schedule?`)) return
    try {
      await apiRequest(`/api/v1/mass-schedule/${encodeURIComponent(schedule.id)}`, {
        method: 'DELETE',
        token: session?.token,
      })
      setSchedules((current) => current.filter((item) => item.id !== schedule.id))
      onNotice('Mass schedule entry deleted.')
    } catch (deleteError) {
      onNotice(deleteError.message)
    }
  }

  const saveSchedule = (updatedSchedule) => {
    setSchedules((current) => {
      const exists = current.some((item) => item.id === updatedSchedule.id)
      return [...(exists
        ? current.map((item) => item.id === updatedSchedule.id ? updatedSchedule : item)
        : [...current, updatedSchedule])]
        .sort((left, right) => left.displayOrder - right.displayOrder)
    })
    onNotice(editingSchedule ? 'Mass schedule updated.' : 'Mass schedule entry added.')
  }

  return (
    <section className="admin-mass-schedule">
      <header className="admin-mass-schedule-heading">
        <div>
          <h1>Mass Schedule</h1>
          <p>Manage the times displayed on the public Mass &amp; Services page.</p>
        </div>
        <button type="button" onClick={openNewSchedule}>+ Add schedule</button>
      </header>
      {error && <p className="admin-mass-schedule-error" role="alert">Schedule could not be loaded: {error}</p>}
      <div className="admin-mass-schedule-grid">
        {loading && <p className="admin-mass-schedule-empty">Loading schedule…</p>}
        {!loading && !error && schedules.map((schedule) => (
          <article className="admin-mass-schedule-card" key={schedule.id}>
            <div className="admin-mass-schedule-card-heading">
              <span>
                {massScheduleIconImages[schedule.icon]
                  ? <img src={massScheduleIconImages[schedule.icon]} alt="" />
                  : schedule.icon}
              </span>
              <div><h2>{schedule.title}</h2><small>Order {schedule.displayOrder}</small></div>
            </div>
            <p>{schedule.schedule}</p>
            <footer>
              <button type="button" onClick={() => {
                setEditingSchedule(schedule)
                setEditorOpen(true)
              }}>Edit</button>
              <button type="button" onClick={() => handleDelete(schedule)}>Delete</button>
            </footer>
          </article>
        ))}
        {!loading && !error && schedules.length === 0 && (
          <p className="admin-mass-schedule-empty">No Mass schedule entries have been added.</p>
        )}
      </div>
      {editorOpen && (
        <MassScheduleEditor
          schedule={editingSchedule}
          token={session?.token}
          displayOrder={schedules.length}
          onClose={() => {
            setEditorOpen(false)
            setEditingSchedule(null)
          }}
          onSaved={saveSchedule}
        />
      )}
    </section>
  )
}

export default MassSchedule

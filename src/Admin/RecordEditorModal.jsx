import { useState } from 'react'
import { apiRequest, apiUrl, apiUpload } from '../api.js'
import { getSession } from '../auth.js'
import './ContentForm.css'

function fieldValue(record, field) {
  const value = record?.data?.[field.name]
  if (field.type === 'list') return Array.isArray(value) ? value.join(', ') : value || ''
  if (field.type === 'date') return typeof value === 'string' ? value.slice(0, 10) : ''
  return value ?? ''
}

function getExecutives(record) {
  const savedExecutives = record?.data?.executives
  const source = Array.isArray(savedExecutives)
    ? savedExecutives.filter((executive) => executive && typeof executive === 'object')
    : record?.data?.president
      ? [{ role: 'President', name: record.data.president, phone: '' }]
      : []

  return source.map((executive, index) => ({
    key: `executive-${index}`,
    role: typeof executive.role === 'string' ? executive.role : '',
    name: typeof executive.name === 'string' ? executive.name : '',
    phone: typeof executive.phone === 'string' ? executive.phone : '',
  }))
}

function RecordEditorModal({ resource, record, title, fields, onClose, onSaved }) {
  const session = getSession()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [executives, setExecutives] = useState(() => getExecutives(record))
  const [nextExecutiveId, setNextExecutiveId] = useState(() => getExecutives(record).length)
  const executiveField = fields.find((field) => field.type === 'executives')
  const imageField = fields.find((field) => field.type === 'image')

  const updateExecutive = (key, field, value) => {
    setExecutives((current) => current.map((executive) => (
      executive.key === key ? { ...executive, [field]: value } : executive
    )))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(fields.filter((field) => !['executives', 'image'].includes(field.type)).map((field) => {
      const value = String(formData.get(field.name) || '').trim()
      return [field.name, field.type === 'list'
        ? value.split(',').map((item) => item.trim()).filter(Boolean)
        : value]
    }))
    let uploadedImageId = ''
    let recordSaved = false
    if (imageField) data[imageField.name] = record?.data?.[imageField.name] || ''
    if (executiveField) {
      data[executiveField.name] = executives
        .map(({ role, name, phone }) => ({
          role: role.trim(),
          name: name.trim(),
          phone: phone.trim(),
        }))
        .filter((executive) => executive.role || executive.name || executive.phone)
    }

    try {
      if (imageField) {
        const selectedImage = formData.get(`${imageField.name}Upload`)
        if (selectedImage && typeof selectedImage !== 'string' && selectedImage.size > 0) {
          const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
          if (!allowedImageTypes.has(selectedImage.type)) {
            throw new Error('Choose a JPEG, PNG, GIF, or WebP portrait image.')
          }
          if (selectedImage.size > 20 * 1024 * 1024) {
            throw new Error('Portrait images must be 20 MiB or smaller.')
          }
          const name = String(formData.get('name') || formData.get('fullName') || title).trim()
          const uploaded = await apiUpload(
            '/api/v1/media',
            selectedImage,
            'Pastoral Team',
            session?.token,
            { title: `Portrait - ${name}`, description: 'Pastoral team portrait' },
          )
          uploadedImageId = uploaded.id
          data[imageField.name] = uploaded.id
        }
      }

      const path = `/api/v1/records/${encodeURIComponent(resource)}${record ? `/${encodeURIComponent(record.id)}` : ''}`
      const result = await apiRequest(path, {
        method: record ? 'PATCH' : 'POST',
        body: data,
        token: session?.token,
      })
      if (!result?.record) throw new Error(`The server did not confirm the ${title.toLowerCase()}.`)
      recordSaved = true
      onSaved(result.record)
      onClose()
    } catch (submitError) {
      let message = submitError.message
      if (uploadedImageId && !recordSaved) {
        try {
          await apiRequest(`/api/v1/media/${encodeURIComponent(uploadedImageId)}`, {
            method: 'DELETE',
            token: session?.token,
          })
        } catch (cleanupError) {
          message += ` The uploaded portrait could not be removed: ${cleanupError.message}`
        }
      }
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content-form-backdrop">
      <section className="content-form-dialog" role="dialog" aria-modal="true" aria-labelledby="record-editor-title">
        <header className="content-form-heading">
          <div>
            <h2 id="record-editor-title">{record ? `Edit ${title}` : `Add ${title}`}</h2>
            <p>Update the details below and save your changes.</p>
          </div>
          <button type="button" aria-label="Close form" onClick={onClose} disabled={saving}>×</button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="content-form-fields">
            {fields.map((field, index) => field.type === 'executives' ? (
              <div className="content-form-field content-form-field-wide content-form-executives" key={field.name}>
                <span>{field.label}</span>
                <div className="content-form-executive-list">
                  {executives.map((executive) => (
                    <div className="content-form-executive-row" key={executive.key}>
                      <label>
                        Role
                        <input
                          type="text"
                          maxLength="80"
                          required
                          value={executive.role}
                          onChange={(event) => updateExecutive(executive.key, 'role', event.target.value)}
                        />
                      </label>
                      <label>
                        Executive name
                        <input
                          type="text"
                          maxLength="160"
                          required
                          value={executive.name}
                          onChange={(event) => updateExecutive(executive.key, 'name', event.target.value)}
                        />
                      </label>
                      <label>
                        Phone
                        <input
                          type="tel"
                          maxLength="40"
                          value={executive.phone}
                          onChange={(event) => updateExecutive(executive.key, 'phone', event.target.value)}
                        />
                      </label>
                      <button
                        type="button"
                        aria-label={`Remove ${executive.name || 'executive'} row`}
                        onClick={() => setExecutives((current) => current.filter((item) => item.key !== executive.key))}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="content-form-add-executive"
                  type="button"
                  onClick={() => {
                    setExecutives((current) => [...current, {
                      key: `executive-${nextExecutiveId}`,
                      role: '',
                      name: '',
                      phone: '',
                    }])
                    setNextExecutiveId((current) => current + 1)
                  }}
                >
                  + Add executive
                </button>
              </div>
            ) : field.type === 'image' ? (
              <label className={`content-form-field${field.wide ? ' content-form-field-wide' : ''}`} key={field.name}>
                <span>{field.label}</span>
                {record?.data?.[field.name] && (
                  <img
                    className="content-form-image-preview"
                    src={apiUrl(`/api/v1/pastoral-team/${encodeURIComponent(record.id)}/image`)}
                    alt={`Current portrait of ${record.data.name || record.data.fullName || title}`}
                  />
                )}
                <input
                  name={`${field.name}Upload`}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                />
                <small>Optional. Leave blank to keep the current portrait.</small>
              </label>
            ) : (
              <label className={`content-form-field${field.wide ? ' content-form-field-wide' : ''}`} key={field.name}>
                <span>{field.label}</span>
                {field.type === 'textarea' ? (
                  <textarea
                    name={field.name}
                    rows={field.rows || 4}
                    maxLength={field.maxLength}
                    required={field.required}
                    defaultValue={fieldValue(record, field)}
                    autoFocus={index === 0}
                  />
                ) : field.type === 'select' ? (
                  <select name={field.name} required={field.required} defaultValue={fieldValue(record, field) || field.options[0]}>
                    {field.options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                ) : (
                  <input
                    name={field.name}
                    type={field.type === 'list' ? 'text' : field.type || 'text'}
                    maxLength={field.maxLength}
                    required={field.required}
                    defaultValue={fieldValue(record, field)}
                    placeholder={field.type === 'list' ? 'Separate items with commas' : ''}
                    autoFocus={index === 0}
                  />
                )}
              </label>
            ))}
          </div>

          {error && <p className="content-form-error" role="alert">{error}</p>}

          <footer className="content-form-actions">
            <button type="button" className="content-form-cancel" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="content-form-submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default RecordEditorModal

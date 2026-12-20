import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { getSession } from '../auth.js'
import './AnnouncementRequests.css'

function decodeApplicationServerKey(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(normalized + '='.repeat((4 - (normalized.length % 4)) % 4))
  return Uint8Array.from(binary, (character) => character.charCodeAt(0)).buffer
}

function AnnouncementRequests({ onNotice }) {
  const session = getSession()
  const isSuperAdmin = session?.user?.role === 'super_admin'
  const [submissions, setSubmissions] = useState([])
  const [appointmentRequests, setAppointmentRequests] = useState([])
  const [pushState, setPushState] = useState({ checking: true, supported: true, subscribed: false, error: '' })
  const [pushBusy, setPushBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [loadError, setLoadError] = useState('')
  const [credentialsLoading, setCredentialsLoading] = useState(isSuperAdmin)
  const [credentialsConfigured, setCredentialsConfigured] = useState(false)
  const [posterUsername, setPosterUsername] = useState('')
  const [posterPassword, setPosterPassword] = useState('')
  const [savingCredentials, setSavingCredentials] = useState(false)
  const [credentialsError, setCredentialsError] = useState('')

  useEffect(() => {
    let active = true
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setPushState({ checking: false, supported: false, subscribed: false, error: '' })
      return () => {
        active = false
      }
    }

    navigator.serviceWorker.getRegistration('/')
      .then((registration) => registration?.pushManager.getSubscription())
      .then((subscription) => {
        if (active) setPushState({ checking: false, supported: true, subscribed: Boolean(subscription), error: '' })
      })
      .catch((error) => {
        if (active) setPushState({ checking: false, supported: true, subscribed: false, error: error.message })
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/v1/announcement-submissions', { token: session?.token }),
      apiRequest('/api/v1/appointment-requests', { token: session?.token }),
    ])
      .then(([announcementResult, appointmentResult]) => {
        if (!Array.isArray(announcementResult.submissions) || !Array.isArray(appointmentResult.requests)) {
          throw new Error('The server returned invalid incoming requests.')
        }
        if (active) {
          setSubmissions(announcementResult.submissions)
          setAppointmentRequests(appointmentResult.requests)
        }
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [session?.token])

  useEffect(() => {
    if (!isSuperAdmin) return undefined
    let active = true
    apiRequest('/api/v1/announcement-poster-credentials', { token: session?.token })
      .then((result) => {
        if (!active) return
        setCredentialsConfigured(result.configured)
        setPosterUsername(result.username)
      })
      .catch((error) => {
        if (active) setCredentialsError(error.message)
      })
      .finally(() => {
        if (active) setCredentialsLoading(false)
      })
    return () => {
      active = false
    }
  }, [isSuperAdmin, session?.token])

  const decideSubmission = async (submission, decision) => {
    setBusyId(submission.id)
    try {
      await apiRequest(`/api/v1/announcement-submissions/${encodeURIComponent(submission.id)}`, {
        method: 'PATCH',
        body: { decision },
        token: session?.token,
      })
      setSubmissions((current) => current.filter((item) => item.id !== submission.id))
      onNotice(decision === 'approve' ? 'Announcement approved and published.' : 'Announcement declined.')
    } catch (error) {
      onNotice(error.message)
    } finally {
      setBusyId('')
    }
  }

  const decideAppointment = async (appointment, decision) => {
    setBusyId(appointment.id)
    try {
      await apiRequest(`/api/v1/appointment-requests/${encodeURIComponent(appointment.id)}`, {
        method: 'PATCH',
        body: { decision },
        token: session?.token,
      })
      setAppointmentRequests((current) => current.filter((item) => item.id !== appointment.id))
      onNotice(decision === 'approve' ? 'Appointment request approved.' : 'Appointment request declined.')
    } catch (error) {
      onNotice(error.message)
    } finally {
      setBusyId('')
    }
  }

  const changePushSubscription = async () => {
    setPushBusy(true)
    setPushState((current) => ({ ...current, error: '' }))
    try {
      if (pushState.subscribed) {
        const registration = await navigator.serviceWorker.getRegistration('/')
        const subscription = await registration?.pushManager.getSubscription()
        if (subscription) {
          await apiRequest('/api/v1/push-subscriptions', {
            method: 'DELETE',
            body: { endpoint: subscription.endpoint },
            token: session?.token,
          })
          await subscription.unsubscribe()
        }
        setPushState((current) => ({ ...current, subscribed: false }))
        return
      }

      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        throw new Error('Allow notifications for this site in your browser settings to receive admin alerts.')
      }
      const settings = await apiRequest('/api/v1/push-subscriptions', { token: session?.token })
      if (!settings.configured || !settings.publicKey) {
        throw new Error('Web Push is not configured on the server. Contact the site administrator.')
      }
      const registration = await navigator.serviceWorker.register('/service-worker.js')
      await navigator.serviceWorker.ready
      const existingSubscription = await registration.pushManager.getSubscription()
      const subscription = existingSubscription || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeApplicationServerKey(settings.publicKey),
      })
      await apiRequest('/api/v1/push-subscriptions', {
        method: 'POST',
        body: subscription.toJSON(),
        token: session?.token,
      })
      setPushState((current) => ({ ...current, subscribed: true }))
    } catch (error) {
      setPushState((current) => ({ ...current, error: error.message }))
    } finally {
      setPushBusy(false)
    }
  }

  const saveCredentials = async (event) => {
    event.preventDefault()
    setSavingCredentials(true)
    setCredentialsError('')
    try {
      const result = await apiRequest('/api/v1/announcement-poster-credentials', {
        method: 'PUT',
        body: { username: posterUsername, password: posterPassword },
        token: session?.token,
      })
      setPosterUsername(result.username)
      setCredentialsConfigured(result.configured)
      setPosterPassword('')
      onNotice(credentialsConfigured ? 'Announcement posting credentials updated.' : 'Announcement posting credentials created.')
    } catch (error) {
      setCredentialsError(error.message)
    } finally {
      setSavingCredentials(false)
    }
  }

  return (
    <section className="announcement-requests panel" aria-label="Incoming announcements and appointment requests">
      <section className="push-notification-settings" aria-labelledby="push-notification-settings-title">
        <div>
          <h2 id="push-notification-settings-title">Browser Notifications</h2>
          <p>Enable alerts on this device to hear about new announcements and booking requests, even when the site is closed.</p>
        </div>
        {pushState.supported ? (
          <button type="button" onClick={changePushSubscription} disabled={pushState.checking || pushBusy}>
            {pushBusy ? 'Saving…' : pushState.checking ? 'Checking…' : pushState.subscribed ? 'Disable notifications' : 'Enable notifications'}
          </button>
        ) : <span className="push-notification-unsupported">Web Push is not supported by this browser.</span>}
        {pushState.error && <p className="announcement-request-error" role="alert">{pushState.error}</p>}
      </section>
      {isSuperAdmin && (
        <section className="announcement-poster-settings" aria-labelledby="announcement-poster-settings-title">
          <header>
            <div>
              <h2 id="announcement-poster-settings-title">Client Posting Credentials</h2>
              <p>Create or change the username and password used only to submit announcements.</p>
            </div>
            <span>{credentialsConfigured ? 'Configured' : 'Not configured'}</span>
          </header>
          {credentialsLoading ? <p role="status">Loading posting credentials…</p> : (
            <form onSubmit={saveCredentials}>
              <label>
                <span>Username</span>
                <input
                  type="text"
                  value={posterUsername}
                  onChange={(event) => setPosterUsername(event.target.value)}
                  minLength="3"
                  maxLength="64"
                  pattern="[A-Za-z0-9._-]{3,64}"
                  autoComplete="off"
                  required
                />
              </label>
              <label>
                <span>{credentialsConfigured ? 'New password (optional)' : 'Password'}</span>
                <input
                  type="password"
                  value={posterPassword}
                  onChange={(event) => setPosterPassword(event.target.value)}
                  minLength="8"
                  maxLength="256"
                  autoComplete="new-password"
                  placeholder={credentialsConfigured ? 'Leave blank to keep current password' : ''}
                  required={!credentialsConfigured}
                />
              </label>
              {credentialsError && <p className="announcement-request-error" role="alert">{credentialsError}</p>}
              <button type="submit" disabled={savingCredentials}>
                {savingCredentials ? 'Saving…' : credentialsConfigured ? 'Update credentials' : 'Create credentials'}
              </button>
            </form>
          )}
        </section>
      )}

      <section className="appointment-review" aria-labelledby="appointment-review-title">
        <header>
          <div>
            <h2 id="appointment-review-title">Appointment &amp; Mass Requests</h2>
            <p>Review appointment and Mass intention requests. Contact parishioners using the details provided.</p>
          </div>
          <span>{appointmentRequests.length}</span>
        </header>
        {loading && <p className="announcement-request-empty" role="status">Loading appointment requests…</p>}
        {!loading && loadError && <p className="announcement-request-error" role="alert">{loadError}</p>}
        {!loading && !loadError && appointmentRequests.length === 0 && (
          <p className="announcement-request-empty">There are no appointment or Mass requests awaiting approval.</p>
        )}
        <div className="announcement-review-list">
          {appointmentRequests.map((appointment) => (
            <article className="announcement-review-card" key={appointment.id}>
              <div>
                <span className="announcement-review-category">{appointment.service}</span>
                <h3>{appointment.fullName}</h3>
                <p><strong>Preferred date:</strong> {appointment.requestedDate}</p>
                {appointment.notes && <p><strong>Notes:</strong> {appointment.notes}</p>}
                <div className="announcement-review-sender">
                  <span><strong>Phone:</strong> <a href={`tel:${appointment.phone}`}>{appointment.phone}</a></span>
                  {appointment.email && <span><strong>Email:</strong> <a href={`mailto:${appointment.email}`}>{appointment.email}</a></span>}
                  <span><strong>Submitted:</strong> {new Date(appointment.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <div className="announcement-review-actions">
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => decideAppointment(appointment, 'approve')}
                >
                  {busyId === appointment.id ? 'Saving…' : 'Approve'}
                </button>
                <button
                  type="button"
                  className="decline"
                  disabled={Boolean(busyId)}
                  onClick={() => decideAppointment(appointment, 'decline')}
                >
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="announcement-review" aria-labelledby="announcement-review-title">
        <header>
          <div>
            <h2 id="announcement-review-title">Awaiting Approval</h2>
            <p>Review announcements submitted from the public website.</p>
          </div>
          <span>{submissions.length}</span>
        </header>
        {loading && <p className="announcement-request-empty" role="status">Loading submissions…</p>}
        {!loading && loadError && <p className="announcement-request-error" role="alert">{loadError}</p>}
        {!loading && !loadError && submissions.length === 0 && (
          <p className="announcement-request-empty">There are no announcements awaiting approval.</p>
        )}
        <div className="announcement-review-list">
          {submissions.map((submission) => (
            <article className="announcement-review-card" key={submission.id}>
              <div>
                <span className="announcement-review-category">{submission.data.type}</span>
                <h3>{submission.data.title}</h3>
                <p>{submission.data.description}</p>
                <div className="announcement-review-sender">
                  <span><strong>Full name:</strong> {submission.data.sender?.fullName || 'Unavailable'}</span>
                  <span><strong>Society:</strong> {submission.data.sender?.society || 'No society registered'}</span>
                  <span><strong>Phone:</strong> {submission.data.sender?.phone || 'Unavailable'}</span>
                  <span><strong>Submitted:</strong> {submission.data.date}</span>
                </div>
              </div>
              <div className="announcement-review-actions">
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => decideSubmission(submission, 'approve')}
                >
                  {busyId === submission.id ? 'Saving…' : 'Approve'}
                </button>
                <button
                  type="button"
                  className="decline"
                  disabled={Boolean(busyId)}
                  onClick={() => decideSubmission(submission, 'decline')}
                >
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}

export default AnnouncementRequests

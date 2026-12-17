import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { getSession } from '../auth.js'
import './ContactMessages.css'

const pageSize = 20

function formatMessageDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date not available'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function ContactMessages({ onNotice }) {
  const session = getSession()
  const [inbox, setInbox] = useState({ page: 0, messages: [], error: '', total: 0, unread: 0 })
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState('')
  const loading = inbox.page !== page
  const messages = loading ? [] : inbox.messages
  const error = loading ? '' : inbox.error
  const total = inbox.total
  const unread = inbox.unread
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    let active = true
    apiRequest(`/api/v1/contact-messages?limit=${pageSize}&offset=${(page - 1) * pageSize}`, {
      token: session?.token,
    })
      .then((result) => {
        if (!Array.isArray(result.messages)) throw new Error('The server returned an invalid message inbox.')
        if (active) {
          setInbox({
            page,
            messages: result.messages,
            error: '',
            total: result.total,
            unread: result.unread,
          })
        }
      })
      .catch((loadError) => {
        if (active) {
          setInbox((current) => ({ ...current, page, messages: [], error: loadError.message }))
          onNotice(loadError.message)
        }
      })
    return () => {
      active = false
    }
  }, [onNotice, page, session?.token])

  const toggleReadStatus = async (message) => {
    const status = message.status === 'unread' ? 'read' : 'unread'
    setUpdatingId(message.id)
    try {
      const result = await apiRequest(`/api/v1/contact-messages/${encodeURIComponent(message.id)}`, {
        method: 'PATCH',
        token: session?.token,
        body: { status },
      })
      if (!result?.message) throw new Error('The server did not confirm the message update.')
      setInbox((current) => ({
        ...current,
        messages: current.messages.map((item) => item.id === message.id ? result.message : item),
        unread: Math.max(0, current.unread + (status === 'read' ? -1 : 1)),
      }))
    } catch (updateError) {
      onNotice(updateError.message)
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <section className="admin-contact-messages">
      <header className="admin-contact-messages-heading">
        <div>
          <h1>Contact Messages</h1>
          <p>Messages submitted through the public Contact Us form.</p>
        </div>
        <div className="admin-contact-message-counts">
          <span>{total} total</span>
          <strong>{unread} unread</strong>
        </div>
      </header>
      {error && <p className="admin-contact-messages-error" role="alert">The inbox could not be loaded: {error}</p>}
      <div className="admin-contact-message-list">
        {loading && <p className="admin-contact-messages-empty" role="status">Loading messages…</p>}
        {!loading && !error && messages.map((message) => (
          <article className={`admin-contact-message-card ${message.status}`} key={message.id}>
            <header>
              <div>
                <h2>{message.name}</h2>
                <time dateTime={message.createdAt}>{formatMessageDate(message.createdAt)}</time>
              </div>
              <span className={`admin-contact-message-status ${message.status}`}>{message.status}</span>
            </header>
            <div className="admin-contact-message-sender">
              <a href={`mailto:${message.email}`}>{message.email}</a>
              <a href={`tel:${message.phone}`}>{message.phone}</a>
            </div>
            <p className="admin-contact-message-body">{message.message}</p>
            <footer>
              <button
                type="button"
                disabled={updatingId === message.id}
                onClick={() => toggleReadStatus(message)}
              >
                {updatingId === message.id ? 'Updating…' : message.status === 'unread' ? 'Mark as read' : 'Mark as unread'}
              </button>
            </footer>
          </article>
        ))}
        {!loading && !error && messages.length === 0 && (
          <p className="admin-contact-messages-empty">No contact messages have been received yet.</p>
        )}
      </div>
      {total > pageSize && (
        <footer className="admin-contact-messages-pagination">
          <span>Page {page} of {pageCount}</span>
          <div>
            <button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
            <button type="button" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)}>Next</button>
          </div>
        </footer>
      )}
    </section>
  )
}

export default ContactMessages

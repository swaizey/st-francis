import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import useTurnstile from '../hooks/useTurnstile.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './ContactUs.css'

const contactDetails = [
  {
    title: 'Our Address',
    lines: ['123 Francis Avenue,', 'Onitsha, Anambra State'],
    icon: 'pin',
  },
  {
    title: 'Phone',
    lines: ['+234 701 234 5678', '+234 806 987 6543'],
    icon: 'phone',
  },
  {
    title: 'Email',
    lines: ['info@stfrancischurch.org'],
    icon: 'email',
  },
  {
    title: 'Office Hours',
    lines: ['Mon – Fri:', '8:00 AM – 5:00 PM'],
    icon: 'clock',
  },
]

const Icon = ({ name }) => {
  const paths = {
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    phone: <path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z" />,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    person: <><circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    message: <><path d="M4 5h16v12H9l-5 4V5Z" /><path d="M8 9h8m-8 4h6" /></>,
    send: <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />,
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  )
}

const ContactUs = () => {
  const [formNotice, setFormNotice] = useState({ message: '', type: '' })
  const [sending, setSending] = useState(false)
  const {
    containerRef: turnstileContainerRef,
    error: turnstileError,
    takeToken: takeTurnstileToken,
    reset: resetTurnstile,
  } = useTurnstile('contact')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setSending(true)
    setFormNotice({ message: '', type: '' })
    try {
      const turnstileToken = takeTurnstileToken()
      if (!turnstileToken) throw new Error('Complete the security check before sending your message.')
      const result = await apiRequest('/api/v1/contact-messages', {
        method: 'POST',
        body: {
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone'),
          message: formData.get('message'),
          'cf-turnstile-response': turnstileToken,
        },
      })
      if (!result?.message) throw new Error('The server did not confirm receipt of your message.')
      form.reset()
      setFormNotice({ message: 'Your message has been sent to the Parish Office.', type: 'success' })
    } catch (error) {
      setFormNotice({ message: error.message, type: 'error' })
    } finally {
      resetTurnstile()
      setSending(false)
    }
  }

  return (
    <div className="app-shell contact-page">
      <SiteHeader activePage="contact" />
      <main>
        <section
          className="contact-page-hero"
          style={{ '--contact-hero-image': `url(${heroImage})`, '--contact-mobile-hero-image': `url(${mobileHeroImage})` }}
        >
          <div className="contact-page-hero-copy">
            <h1>Contact Us</h1>
            <span className="contact-page-divider" aria-hidden="true">✝</span>
            <p>We would love to hear from you.<br />Get in touch with our parish.</p>
          </div>
        </section>

        <section className="contact-info-grid" aria-label="Parish contact information">
          {contactDetails.map((detail) => (
            <article className="contact-info-card" key={detail.title}>
              <span className="contact-info-icon"><Icon name={detail.icon} /></span>
              <h2>{detail.title}</h2>
              {detail.lines.map((line) => <p key={line}>{line}</p>)}
            </article>
          ))}
        </section>

        <section className="contact-main">
          <section className="contact-form-panel" aria-labelledby="contact-form-title">
            <h2 id="contact-form-title">Send Us a Message</h2>
            <p>We are here to help. Kindly fill the form below.</p>
            <form onSubmit={handleSubmit}>
              <label>
                <Icon name="person" />
                <span className="visually-hidden">Your Name</span>
                <input name="name" type="text" autoComplete="name" maxLength="120" placeholder="Your Name" required />
              </label>
              <label>
                <Icon name="email" />
                <span className="visually-hidden">Your Email</span>
                <input name="email" type="email" autoComplete="email" maxLength="254" placeholder="Your Email" required />
              </label>
              <label>
                <Icon name="phone" />
                <span className="visually-hidden">Your Phone</span>
                <input name="phone" type="tel" autoComplete="tel" maxLength="40" placeholder="Your Phone" required />
              </label>
              <label className="contact-message-field">
                <Icon name="message" />
                <span className="visually-hidden">Your Message</span>
                <textarea name="message" maxLength="5000" placeholder="Your Message" rows="3" required />
              </label>
              <div ref={turnstileContainerRef} />
              {turnstileError && <p role="alert">{turnstileError}</p>}
              <button type="submit" disabled={sending}><Icon name="send" />{sending ? 'Sending…' : 'Send Message'}</button>
              {formNotice.message && <p className={`contact-form-notice ${formNotice.type}`} role={formNotice.type === 'error' ? 'alert' : 'status'}>{formNotice.message}</p>}
            </form>
          </section>

          <section className="contact-map-panel" aria-labelledby="find-us-title">
            <h2 id="find-us-title"><Icon name="pin" />Find Us</h2>
            <iframe
              title="Map showing Onitsha, Anambra State"
              src="https://www.openstreetmap.org/export/embed.html?bbox=6.71%2C6.09%2C6.85%2C6.20&layer=mapnik&marker=6.145%2C6.785"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </section>
        </section>

        <section className="contact-quote">
          <p>“The Lord is near to all who call upon Him.”<small>— Psalm 145:18</small></p>
          <Link to="/mass-services">Visit Our Church <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default ContactUs

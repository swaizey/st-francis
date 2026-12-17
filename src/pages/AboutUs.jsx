import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, apiUrl } from '../api.js'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import parishImage from '../assets/homehero.png'
import historyImage from '../assets/gallery1.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import './AboutUs.css'

const churchLeaders = ['Laity Chairman', 'CMO President', 'CWO President', 'CYON President']

const LeadershipSection = ({ title, roles, className }) => (
  <section className={`about-team-section ${className}`} aria-label={title}>
    <header>
      <p className="about-team-kicker">OUR PARISH COMMUNITY</p>
      <h2>{title}</h2>
    </header>
    <ul className="about-team-grid">
      {roles.map((role) => (
        <li className="about-team-card" key={role}>
          <span className="about-team-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
          </span>
          <h3>{role}</h3>
        </li>
      ))}
    </ul>
  </section>
)

const PastoralTeamSection = () => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/v1/pastoral-team')
      .then((result) => {
        if (!Array.isArray(result?.members)) throw new Error('The server returned an invalid pastoral team list.')
        if (active) setMembers(result.members)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="about-team-section about-pastoral-team" aria-label="Pastoral Team">
      <header>
        <p className="about-team-kicker">OUR PARISH COMMUNITY</p>
        <h2>Pastoral Team</h2>
      </header>
      {loading && <p className="about-team-feedback" role="status">Loading the pastoral team…</p>}
      {!loading && error && <p className="about-team-feedback is-error" role="alert">The pastoral team could not be loaded: {error}</p>}
      {!loading && !error && members.length === 0 && (
        <p className="about-team-feedback">Pastoral team details will be updated soon.</p>
      )}
      {!loading && !error && members.length > 0 && (
        <ul className="about-team-grid">
          {members.map((member) => (
            <li className="about-team-card" key={member.id}>
              {member.imageUrl
                ? <img className="about-team-image" src={apiUrl(member.imageUrl)} alt={member.name} loading="lazy" />
                : <span className="about-team-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
                </span>}
              <h3>{member.name}</h3>
              <p className="about-team-role">{member.role}</p>
              <p className="about-team-position">{member.position}</p>
              {member.phone
                ? <a className="about-team-phone" href={`tel:${member.phone}`}>{member.phone}</a>
                : <p className="about-team-phone">Phone not provided</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const AboutUs = () => (
  <div className="app-shell about-page">
    <SiteHeader activePage="about" />
    <main>
      <section
        className="about-page-hero"
        style={{ '--about-hero-image': `url(${heroImage})`, '--about-mobile-hero-image': `url(${mobileHeroImage})` }}
      >
        <div className="about-page-hero-copy">
          <h1>About Us</h1>
          <span className="about-page-divider" aria-hidden="true">✝</span>
          <p>A welcoming parish,<br />rooted in Christ, inspired by St. Francis.</p>
        </div>
      </section>

      <section className="about-parish-section">
        <div className="about-parish-copy">
          <h2>Our Parish</h2>
          <p>St. Francis Catholic Church is a vibrant faith community, united in Christ, and guided by the spirit of St. Francis of Assisi. We come together to worship God, grow in faith, serve one another, and share His love in our world.</p>
        </div>
        <img src={parishImage} alt="Church and gardens at St. Francis Catholic Church" />
      </section>

      <section className="about-values" aria-label="Our mission and vision">
        <article className="about-value-card">
          <span className="about-value-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><path d="m12 12 7-7m-4 0h4v4" /></svg>
          </span>
          <div>
            <h2>Our Mission</h2>
            <p>To proclaim the Gospel, celebrate the Sacraments, and build a welcoming community of faith, hope and love.</p>
          </div>
        </article>
        <article className="about-value-card">
          <span className="about-value-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
          </span>
          <div>
            <h2>Our Vision</h2>
            <p>A parish where every person encounters Christ, grows in holiness, and serves others with joy.</p>
          </div>
        </article>
      </section>

      <PastoralTeamSection />
      <LeadershipSection title="Leaders of the Church" roles={churchLeaders} className="about-church-leaders" />

      <section className="about-history">
        <div className="about-history-copy">
          <h2>Our History</h2>
          <p>Rooted in the rich tradition of the Catholic Church and inspired by the life of St. Francis of Assisi, our parish has been a place of prayer, worship and service for many years. Through the grace of God, we continue to grow as a family of faith.</p>
          <Link to="/parish-life">Learn More About Our Parish <span aria-hidden="true">→</span></Link>
        </div>
        <img src={historyImage} alt="A moment of worship at St. Francis parish" />
      </section>

      <section className="about-quote">
        <p>“The Lord has done great things for us;<br />we are filled with joy.”<small>— Psalm 126:3</small></p>
        <Link to="/parish-life">Join Our Parish <span aria-hidden="true">→</span></Link>
      </section>
    </main>
    <Footer />
  </div>
)

export default AboutUs

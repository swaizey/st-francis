import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import missalImage from '../assets/missal.png'
import heroImage from '../assets/saint-francis-hero.png'
import prayerImage from '../assets/pof.png'
import priestImage from '../assets/priest.png'
import Nav from '../components/Nav.jsx'
import ParishLogo from '../components/ParishLogo.jsx'

const Icon = ({ name, size = 24, className = '' }) => {
  const paths = {
    megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="m7 14 2 6h4l-2-5M21 10v4" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h3M8 17h3M14 14h3M14 17h3" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    church: <><path d="M3 21h18M5 21V10l7-5 7 5v11M12 2v7M9 5h6M9 21v-6a3 3 0 0 1 6 0v6" /><path d="M2 12h3M19 12h3" /></>,
    heart: <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z" /></>,
    people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1ZM16 14a5 5 0 0 1 5 5v1h-4" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16a2.5 2.5 0 0 1 2.5-2.5H20M8 7h7M8 10h7" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

const ParishEmblem = () => <ParishLogo className="parish-emblem" />

const HeroArtwork = () => (
  <img
    className="hero-artwork"
    src={heroImage}
    alt="Saint Francis praying in a serene church landscape"
  />
)

const AnnouncementImage = () => (
  <div className="announcement-image" aria-hidden="true">
    <img src={missalImage} alt="" />
  </div>
)

const EventImage = () => (
  <div className="event-image" role="img" aria-label="Parishioners gathering together">
    <span className="event-sun" />
    <span className="gathering-person person-one" />
    <span className="gathering-person person-two" />
    <span className="gathering-person person-three" />
    <span className="gathering-person person-four" />
  </div>
)

const getGreeting = () => {
  const hour = new Date().getHours()

  if (hour < 12) return 'Good Morning,'
  if (hour < 18) return 'Good Afternoon,'
  return 'Good Evening,'
}

const Home = () => {
  const [greeting, setGreeting] = useState(getGreeting)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setGreeting(getGreeting())
    }, 60_000)

    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <ParishEmblem />
          <div className="brand-copy">
            <p className="brand-name">St Francis of Asisi Parish</p>
            <p className="brand-motto"><span />Ideal Parish<span /></p>
          </div>
        </div>
      </header>

      <main>
        <section className="welcome-hero">
          <div className="welcome-copy">
            <p className="eyebrow">{greeting}</p>
            <h1>Parishioner!</h1>
            <p className="welcome-intro">Welcome to<br /><strong>St Francis of Asisi Parish</strong></p>
            <div className="ideal-badge"><span />Ideal Parish<span /></div>
          </div>
          <HeroArtwork />
        </section>
        <nav className="service-links" aria-label="Parish services">
          <Link to="/activities"><Icon name="church" size={37} /><span>Parish<br />Activity</span></Link>
          <a href="#prayer"><img src={prayerImage} alt="" /><span>Prayer<br />Request</span></a>
          <Link to="/office-hours"><img src={priestImage} alt="" /><span>Office of<br />the Priest</span></Link>
          <Link to="/parishioner-registration"><Icon name="people" size={37} /><span>Parishioner<br />Register</span></Link>
          <a href="#give"><Icon name="heart" size={37} /><span>Give<br />Online</span></a>
        </nav>
        <section className="content-card announcements-card" aria-labelledby="announcements-title">
          <div className="section-heading">
            <div className="heading-title">
              <span className="heading-icon"><Icon name="megaphone" size={22} /></span>
              <h2 id="announcements-title">Latest Announcements</h2>
            </div>
            <Link className="see-all" to="/announcements">See All <Icon name="arrow" size={17} /></Link>
          </div>
          <article className="announcement">
            <AnnouncementImage />
            <div className="announcement-copy">
              <h3>Sunday Mass Schedule Update</h3>
              <p>Dear Parishioners, the Sunday Mass schedule remains 7:00 AM, 9:00 AM and 11:00 AM.</p>
              <time dateTime="2026-12-07"><Icon name="calendar" size={16} />Dec 7, 2026</time>
            </div>
          </article>
        </section>

        <section className="content-card events-card" aria-labelledby="events-title">
          <div className="section-heading">
            <div className="heading-title">
              <span className="heading-icon"><Icon name="calendar" size={22} /></span>
              <h2 id="events-title">Upcoming Events</h2>
            </div>
            <Link className="see-all" to="/gallery">See All <Icon name="arrow" size={17} /></Link>
          </div>
          <article className="event">
            <div className="event-date"><span>DEC</span><strong>14</strong><em>Sun</em></div>
            <div className="event-details">
              <h3>Parish Monthly Fellowship</h3>
              <p><Icon name="clock" size={16} />After 9:00 AM Mass</p>
              <p><Icon name="pin" size={16} />Parish Hall</p>
            </div>
            <EventImage />
          </article>
        </section>

      </main>

      <Nav />
    </div>
  )
}

export default Home
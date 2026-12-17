import { useState } from 'react'
import { Link } from 'react-router-dom'
import heroImage from '../assets/homehero.png'
import mobileHeroImage from '../assets/homeheromobile.png'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import ParishLogo from '../components/ParishLogo.jsx'
import './ParishActivities.css'

const activities = [
  {
    title: 'Mass Schedule',
    description: <>Sundays: 7:00 AM, 9:00 AM, 11:00 AM<br />Weekdays: 6:30 AM, 6:00 PM</>,
    category: 'Mass',
    icon: 'chalice',
  },
  {
    title: 'Exposition & Benediction',
    description: <>Every Thursday<br />6:00 PM – 7:00 PM</>,
    category: 'Mass',
    icon: 'monstrance',
  },
  {
    title: 'Catechism Classes',
    description: <>Saturdays: 4:00 PM – 5:30 PM</>,
    category: 'Catechism',
    icon: 'bible',
  },
  {
    title: 'Baptism',
    description: <>Every 1st &amp; 3rd Sundays<br />after the 11:00 AM Mass</>,
    category: 'Sacraments',
    icon: 'baptism',
  },
  {
    title: 'Confession',
    description: <>Saturdays: 5:00 PM – 6:00 PM<br />and by appointment</>,
    category: 'Sacraments',
    icon: 'confession',
  },
  {
    title: 'Parish Office Hours',
    description: <>Monday – Friday: 9:00 AM – 5:00 PM<br />Saturday: 9:00 AM – 1:00 PM</>,
    category: 'Parish',
    icon: 'office',
  },
]

const societies = [
  { title: 'Legion\nof Mary', icon: 'mary' },
  { title: 'CEO', subtitle: '(Catholic\nEconomic Org.)', icon: 'giving' },
  { title: 'CMO', subtitle: '(Catholic Men\nOrganisation)', icon: 'people' },
  { title: 'CYON', subtitle: '(Catholic Youth\nOrganisation)', icon: 'youth' },
  { title: 'CHOIR', subtitle: '(Church Choir)', icon: 'music' },
  { title: 'Others', subtitle: '(Other Societies)', icon: 'people' },
]

const ActivityIllustration = ({ type }) => {
  const drawings = {
    chalice: (
      <>
        <path d="M25 25h30l-4 23a11 11 0 0 1-22 0Z" />
        <path d="M40 48v12m-12 5h24M34 65l-3 5h18l-3-5" />
        <path d="M40 9v20m-7-13h14" className="illustration-cross" />
        <path d="M18 61c4-7 8-8 12-8m19 5c5-7 10-7 14-4M18 69c5-4 9-4 14-2m20 1c5-4 9-4 13-1" />
        <circle cx="55" cy="58" r="3" className="illustration-fruit" />
        <circle cx="60" cy="62" r="3" className="illustration-fruit" />
      </>
    ),
    monstrance: (
      <>
        <circle cx="40" cy="35" r="17" />
        <circle cx="40" cy="35" r="9" />
        <path d="M40 5v8m0 44v9M10 35h8m44 0h8M19 14l6 6m30 30 6 6M61 14l-6 6M25 50l-6 6M40 52v9m-10 5h20m-16 5h12" />
        <path d="M40 27v16m-6-8h12" className="illustration-cross" />
      </>
    ),
    bible: (
      <>
        <path d="M13 39c8-5 17-5 27 1 10-6 19-6 27-1v22c-8-5-17-5-27 1-10-6-19-6-27-1Z" />
        <path d="M40 40v22M20 47c5-2 10-1 14 1m-14 5c5-2 10-1 14 1m12-6c5-2 10-2 15 0m-15 6c5-2 10-2 15 0" />
        <path d="M40 10v17m-6-11h12" className="illustration-cross" />
        <path d="M20 65c10 6 21 7 31 1" />
      </>
    ),
    baptism: (
      <>
        <path d="M15 43h50l-5 19a7 7 0 0 1-7 5H27a7 7 0 0 1-7-5Z" />
        <path d="M21 49h38m-19 18v6m-11 0h22" />
        <path d="M28 17c0 5-5 9-5 14a5 5 0 0 0 10 0c0-5-5-9-5-14Zm24-7c0 5-5 9-5 14a5 5 0 0 0 10 0c0-5-5-9-5-14Z" className="illustration-water" />
        <path d="M40 8v12m-5-7h10" className="illustration-cross" />
      </>
    ),
    confession: (
      <>
        <path d="M14 67V31l26-18 26 18v36Z" />
        <path d="M22 67V36h36v31M33 67V46h14v21" />
        <path d="M40 15v13m-5-8h10" className="illustration-cross" />
        <path d="M29 40h22v22H29z" className="illustration-curtain" />
        <path d="M40 40v22" />
      </>
    ),
    office: (
      <>
        <path d="M14 45h52v20H14zM19 65v7m42-7v7M22 38h35v7H22z" />
        <path d="M40 7v17m-6-11h12" className="illustration-cross" />
        <path d="M24 28h14v10H24zM44 28h13v10H44z" />
        <path d="M27 32h8m13 0h7" />
      </>
    ),
  }

  return (
    <span className="activity-art" aria-hidden="true">
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {drawings[type]}
      </svg>
    </span>
  )
}

const SocietyIcon = ({ type }) => {
  if (type === 'music') {
    return <span className="society-symbol music-symbol" aria-hidden="true">𝄞♫</span>
  }

  if (type === 'mary') {
    return <span className="society-symbol mary-symbol" aria-hidden="true">♙</span>
  }

  if (type === 'giving') {
    return (
      <svg className="society-symbol" viewBox="0 0 52 42" aria-hidden="true">
        <path d="M7 25h9l7-7 9 2 7-5a4 4 0 0 1 5 6L34 32H17l-7 5H7Z" />
        <ellipse cx="30" cy="10" rx="8" ry="3" /><path d="M22 10v4c0 2 16 2 16 0v-4m-16 7c0 2 16 2 16 0" />
      </svg>
    )
  }

  return (
    <svg className="society-symbol" viewBox="0 0 52 42" aria-hidden="true">
      <circle cx="14" cy="12" r="6" /><circle cx="26" cy="9" r="7" /><circle cx="39" cy="12" r="6" />
      <path d="M3 36v-5a10 10 0 0 1 18-6m7 11v-7a11 11 0 0 1 21 0v7ZM20 36v-5a6 6 0 0 1 12 0v5Z" />
    </svg>
  )
}

const ParishActivities = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const categories = ['All', 'Mass', 'Sacraments', 'Catechism', 'Societies']
  const visibleActivities = activities.filter((activity) => (
    activeCategory === 'All' ||
    (activeCategory === 'Societies' ? false : activity.category === activeCategory)
  ))

  return (
    <div className="app-shell activities-shell">
      <SiteHeader />
      <main className="activities-page">
      <header className="activities-header">
        <Link className="activity-back" to="/" aria-label="Back to home"><span /></Link>
        <div className="activities-title">
          <div className="activities-title-heading">
            <ParishLogo className="activities-app-logo" />
            <h1>Parish Activities</h1>
          </div>
          <p><span />St Francis of Asisi Parish<span /></p>
        </div>
        <button className="activity-notifications" aria-label="Notifications">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          <span>3</span>
        </button>
      </header>

      <section className="activities-hero" aria-label="Parish activities" style={{ '--activities-hero-image': `url(${heroImage})`, '--activities-mobile-hero-image': `url(${mobileHeroImage})` }}>
        <div className="activities-hero-copy"><h1>Parish Activities</h1><p>Together in Faith,<br />Growing in Christ</p></div>
      </section>

      <div className="category-tabs" role="tablist" aria-label="Activity categories">
        {categories.map((category) => (
          <button
            key={category}
            className={activeCategory === category ? 'selected' : ''}
            onClick={() => setActiveCategory(category)}
            role="tab"
            aria-selected={activeCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      <section className="activity-list" aria-label="Parish activity schedules">
        {visibleActivities.map((activity) => (
          <article className="activity-card" key={activity.title}>
            <ActivityIllustration type={activity.icon} />
            <span className="activity-divider" />
            <div className="activity-copy">
              <h2>{activity.title}</h2>
              <p>{activity.description}</p>
            </div>
            <span className="activity-chevron" aria-hidden="true" />
          </article>
        ))}
      </section>

      {activeCategory !== 'Mass' && activeCategory !== 'Sacraments' && activeCategory !== 'Catechism' && (
        <section className="societies-section" aria-labelledby="societies-title">
          <header className="societies-heading">
            <div><SocietyIcon type="people" /><h2 id="societies-title">Society Meetings</h2></div>
            <button type="button" onClick={() => setActiveCategory('Societies')}>See All <span>→</span></button>
          </header>
          <div className="society-grid">
            {societies.map((society) => (
              <article className="society-card" key={society.title}>
                <SocietyIcon type={society.icon} />
                <h3>{society.title.split('\n').map((line, index) => <span key={line + index}>{line}</span>)}</h3>
                {society.subtitle && <p>{society.subtitle.split('\n').map((line, index) => <span key={line + index}>{line}</span>)}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <footer className="activities-footer"><span />One Parish • One Family • One Mission<span /></footer>
      <div className="home-indicator" aria-hidden="true" />
      </main>
      <Footer />
    </div>
  )
}

export default ParishActivities

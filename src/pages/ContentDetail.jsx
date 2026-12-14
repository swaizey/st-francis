import { Link, useParams } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import Footer from '../components/Footer.jsx'
import { getContentById } from '../parishContent.js'
import './ContentDetail.css'

const pageTypes = {
  society: { collection: 'Societies', path: '/societies' },
  gallery: { collection: 'Gallery', path: '/gallery' },
  announcement: { collection: 'Announcements', path: '/announcements' },
}

const ContentDetail = ({ type }) => {
  const { id } = useParams()
  const pageType = pageTypes[type]
  const item = getContentById(type, id)
  const activePage = type === 'gallery' ? 'gallery' : type === 'announcement' ? 'news' : ''

  if (!item) {
    return (
      <div className="app-shell content-detail-shell">
        <SiteHeader activePage={activePage} />
        <main className="content-detail-page">
          <section className="content-detail-message">
            <ParishLogo className="content-detail-error-logo" />
            <p className="content-detail-eyebrow">{pageType.collection}</p>
            <h1>We couldn’t find that item</h1>
            <p>It may have been removed or the address may be incorrect.</p>
            <Link to={pageType.path}>Back to {pageType.collection}</Link>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  const title = item.name || item.title
  const dateLabel = item.date || (item.dateTime
    ? new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(new Date(`${item.dateTime}T00:00:00`))
    : null)

  return (
    <div className="app-shell content-detail-shell">
      <SiteHeader activePage={activePage} />
      <main className="content-detail-page">
        <article className="content-detail-card">
          <div className="content-detail-image">
            <img src={item.image} alt={title} />
          </div>
          <div className="content-detail-content">
            <div className="content-detail-meta">
              <span>{item.category}</span>
              {dateLabel && <time dateTime={item.dateTime}>{dateLabel}</time>}
            </div>
            <h1>{title}</h1>
            {item.tagline && <p className="content-detail-tagline">{item.tagline}</p>}
            <p className="content-detail-description">{item.description}</p>
            {type === 'society' && (
              <section className="content-detail-extra">
                <h2>Meetings and activities</h2>
                <p>{item.meeting}</p>
                <p>For more information, contact the Parish Office or speak with a society coordinator after Mass.</p>
              </section>
            )}
            {type === 'announcement' && (
              <section className="content-detail-extra">
                <h2>Parish Notice</h2>
                <p>Please contact the Parish Office if you have questions about this announcement.</p>
              </section>
            )}
            {type === 'gallery' && (
              <section className="content-detail-extra">
                <h2>Parish life</h2>
                <p>A moment shared by our parish community.</p>
              </section>
            )}
            <Link className="content-detail-return" to={pageType.path}>Browse all {pageType.collection.toLowerCase()}</Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  )
}

export default ContentDetail

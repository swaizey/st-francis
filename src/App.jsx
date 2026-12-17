import './App.css'
import './pages/HeroViewport.css'
import './pages/WideRegistrationLayouts.css'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ParishActivities from './pages/ParishActivities.jsx'
import ParishOfficeHours from './pages/ParishOfficeHours.jsx'
import MassServices from './pages/MassServices.jsx'
import ParishLife from './pages/ParishLife.jsx'
import NewsEvents from './pages/NewsEvents.jsx'
import AboutUs from './pages/AboutUs.jsx'
import ContactUs from './pages/ContactUs.jsx'
import Announcement from './pages/AnnouncementsHomeStyle.jsx'
import Gallery from './pages/Gallery.jsx'
import Societies from './pages/Societies.jsx'
import ContentDetail from './pages/ContentDetail.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import SacramentAppointment from './pages/SacramentAppointment.jsx'
import AdminDashboard from './Admin/AdminDashboard.jsx'
import { getSession } from './auth.js'

const ParishionerRegistration = lazy(() => import('./pages/ParishionerRegistration.jsx'))

function AdminRoute() {
  const session = getSession()
  if (!session) return <Navigate to="/admin/login" replace />
  if (session.user.role !== 'admin' && session.user.role !== 'super_admin') {
    return <Navigate to="/" replace />
  }
  if (session.user.mustChangePassword) return <Navigate to="/admin/login" replace />
  return <AdminDashboard />
}

function ProfileRoute() {
  const session = getSession()
  if (!session || !['admin', 'super_admin'].includes(session.user.role)) {
    return <Navigate to="/admin/login" replace />
  }
  return <Profile />
}

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminRoute />} />
      <Route path="/" element={<Home />} />
      <Route path="/activities" element={<ParishActivities />} />
      <Route path="/office-hours" element={<ParishOfficeHours />} />
      <Route path="/mass-services" element={<MassServices />} />
      <Route path="/sacrament-appointment/:sacrament" element={<SacramentAppointment />} />
      <Route path="/parish-life" element={<ParishLife />} />
      <Route path="/news-events" element={<NewsEvents />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/announcements" element={<Announcement />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/societies" element={<Societies />} />
      <Route path="/events/:id" element={<ContentDetail type="event" />} />
      <Route path="/societies/:id" element={<ContentDetail type="society" />} />
      <Route path="/gallery/:id" element={<ContentDetail type="gallery" />} />
      <Route path="/announcements/:id" element={<ContentDetail type="announcement" />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      <Route path="/register" element={<Navigate to="/admin/login" replace />} />
      <Route path="/profile" element={<ProfileRoute />} />
      <Route
        path="/parishioner-registration"
        element={(
          <Suspense fallback={<div role="status">Loading parishioner registration…</div>}>
            <ParishionerRegistration />
          </Suspense>
        )}
      />
    </Routes>
  )
}

export default App

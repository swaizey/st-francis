import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ParishActivities from './pages/ParishActivities.jsx'
import ParishOfficeHours from './pages/ParishOfficeHours.jsx'
import MassServices from './pages/MassServices.jsx'
import ParishLife from './pages/ParishLife.jsx'
import NewsEvents from './pages/NewsEvents.jsx'
import AboutUs from './pages/AboutUs.jsx'
import ContactUs from './pages/ContactUs.jsx'
import Announcement from './pages/Announcement.jsx'
import Gallery from './pages/Gallery.jsx'
import Societies from './pages/Societies.jsx'
import ContentDetail from './pages/ContentDetail.jsx'
import Login from './pages/Login.jsx'
import Registration from './pages/Registration.jsx'
import Profile from './pages/Profile.jsx'
import ParishionerRegistration from './pages/ParishionerRegistration.jsx'
import AdminDashboard from './Admin/AdminDashboard.jsx'
import { getSession } from './auth.js'

function AdminRoute() {
  const session = getSession()
  if (!session) return <Navigate to="/login" replace />
  if (session.user.role !== 'admin' && session.user.role !== 'super_admin') {
    return <Navigate to="/" replace />
  }
  if (session.user.mustChangePassword) return <Navigate to="/login" replace />
  return <AdminDashboard />
}

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminRoute />} />
      <Route path="/" element={<Home />} />
      <Route path="/activities" element={<ParishActivities />} />
      <Route path="/office-hours" element={<ParishOfficeHours />} />
      <Route path="/mass-services" element={<MassServices />} />
      <Route path="/parish-life" element={<ParishLife />} />
      <Route path="/news-events" element={<NewsEvents />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/announcements" element={<Announcement />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/societies" element={<Societies />} />
      <Route path="/societies/:id" element={<ContentDetail type="society" />} />
      <Route path="/gallery/:id" element={<ContentDetail type="gallery" />} />
      <Route path="/announcements/:id" element={<ContentDetail type="announcement" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Registration />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/parishioner-registration" element={<ParishionerRegistration />} />
    </Routes>
  )
}

export default App

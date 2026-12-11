import './App.css'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ParishActivities from './pages/ParishActivities.jsx'
import ParishOfficeHours from './pages/ParishOfficeHours.jsx'
import Announcement from './pages/Announcement.jsx'
import Gallery from './pages/Gallery.jsx'
import Societies from './pages/Societies.jsx'
import ContentDetail from './pages/ContentDetail.jsx'
import Login from './pages/Login.jsx'
import Registration from './pages/Registration.jsx'
import Profile from './pages/Profile.jsx'
import ParishionerRegistration from './pages/ParishionerRegistration.jsx'
import AdminDashboard from './Admin/AdminDashboard.jsx'

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/" element={<Home />} />
      <Route path="/activities" element={<ParishActivities />} />
      <Route path="/office-hours" element={<ParishOfficeHours />} />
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

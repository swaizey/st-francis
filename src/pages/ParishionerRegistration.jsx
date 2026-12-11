import { useState } from 'react'
import ParishLogo from '../components/ParishLogo.jsx'
import { societies } from '../parishContent.js'
import './ParishionerRegistration.css'

const statesOfOrigin = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'Federal Capital Territory',
]

const sacraments = [
  'Baptism',
  'First Holy Communion',
  'Confirmation',
  'Matrimony',
  'Anointing of the Sick',
]

const FormIcon = ({ name }) => {
  const paths = {
    person: <><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2Z" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
    family: <><circle cx="8" cy="8" r="3" /><circle cx="16" cy="8" r="3" /><path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 10 0v1" /></>,
    parents: <><circle cx="8" cy="7" r="3" /><circle cx="16" cy="7" r="3" /><path d="M2 20v-1a6 6 0 0 1 12 0v1m-2-1a6 6 0 0 1 10 0v1" /></>,
    phone: <path d="M7.1 3.5 9.5 7a2 2 0 0 1-.2 2.5l-1.1 1.1a14 14 0 0 0 5.2 5.2l1.1-1.1a2 2 0 0 1 2.5-.2l3.5 2.4a2 2 0 0 1 .7 2.5l-.7 1.4a2 2 0 0 1-2.1 1.1A19 19 0 0 1 2.1 5.6a2 2 0 0 1 1.1-2.1l1.4-.7a2 2 0 0 1 2.5.7Z" />,
    sacrament: <><path d="M7 3h10v2a5 5 0 0 1-10 0V3ZM12 10v8m-4 3h8m-6-3h4" /><path d="M7 5H4v2a5 5 0 0 0 5 5m8-7h3v2a5 5 0 0 1-5 5" /></>,
    cross: <path d="M12 3v18M6 9h12" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    check: <path d="m5 12 4 4L19 6" />,
  }

  return (
    <svg
      aria-hidden="true"
      width="23"
      height="23"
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

const ParishionerRegistration = () => {
  const [registrationType, setRegistrationType] = useState('single')
  const [notice, setNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    setNotice('Online parishioner registration is not connected yet. Please contact the Parish Office to submit your details.')
  }

  return (
    <main className="parishioner-page">
      <header className="page-app-logo-header"><ParishLogo /></header>
      <section className="parishioner-hero" aria-label="Parish landscape" />

      <header className="parishioner-heading">
        <h1>Register as a Parishioner</h1>
        <p>Be part of our parish family</p>
      </header>

      <form className="parishioner-form" onSubmit={handleSubmit}>
        <fieldset className="parishioner-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="person" /></span><span>Personal Information</span></legend>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="person" /></span>
            <span className="visually-hidden">Full Name</span>
            <input name="fullName" type="text" autoComplete="name" placeholder="Full Name" required />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="home" /></span>
            <span className="visually-hidden">House Address</span>
            <input name="address" type="text" autoComplete="street-address" placeholder="House Address" required />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="location" /></span>
            <span className="visually-hidden">State of Origin</span>
            <select name="stateOfOrigin" defaultValue="" required>
              <option value="" disabled>State of Origin</option>
              {statesOfOrigin.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>
            <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
          </label>

          <label className="parishioner-field parishioner-date-field">
            <span className="parishioner-field-icon"><FormIcon name="calendar" /></span>
            <span className="visually-hidden">Date of Birth</span>
            <input name="dateOfBirth" type="date" aria-label="Date of Birth" required />
            <span className="parishioner-date-placeholder" aria-hidden="true">Date of Birth</span>
          </label>
        </fieldset>

        <fieldset className="parishioner-section family-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="family" /></span><span>Family Information</span></legend>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="family" /></span>
            <span className="visually-hidden">Family Name</span>
            <input name="familyName" type="text" placeholder="Family Name" />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="parents" /></span>
            <span className="visually-hidden">Parents' Name</span>
            <input name="parentsName" type="text" placeholder="Parents’ Name" />
          </label>

          <div className="registration-type-switch" role="radiogroup" aria-label="Registration type">
            <label className={registrationType === 'single' ? 'selected' : ''}>
              <input
                type="radio"
                name="registrationType"
                value="single"
                checked={registrationType === 'single'}
                onChange={() => setRegistrationType('single')}
              />
              <FormIcon name="person" />
              <span>Single Register</span>
            </label>
            <label className={registrationType === 'family' ? 'selected' : ''}>
              <input
                type="radio"
                name="registrationType"
                value="family"
                checked={registrationType === 'family'}
                onChange={() => setRegistrationType('family')}
              />
              <FormIcon name="family" />
              <span>Family Register</span>
            </label>
          </div>

          {registrationType === 'family' && (
            <label className="parishioner-field">
              <span className="parishioner-field-icon"><FormIcon name="family" /></span>
              <span className="visually-hidden">Names of Family Members</span>
              <input name="familyMembers" type="text" placeholder="Names of Family Members" required />
            </label>
          )}

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="phone" /></span>
            <span className="visually-hidden">Phone Number, optional</span>
            <input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number (if any)" />
          </label>
        </fieldset>

        <fieldset className="parishioner-section compact-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="sacrament" /></span><span>Sacraments Received</span></legend>
          <details className="parishioner-field sacrament-picker">
            <summary>
              <span className="parishioner-field-icon"><FormIcon name="cross" /></span>
              <span>Select Sacraments</span>
              <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
            </summary>
            <div className="sacrament-options">
              {sacraments.map((sacrament) => (
                <label key={sacrament}>
                  <input type="checkbox" name="sacraments" value={sacrament} />
                  <span>{sacrament}</span>
                </label>
              ))}
            </div>
          </details>
        </fieldset>

        <fieldset className="parishioner-section compact-section society-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="family" /></span><span>Society Information</span></legend>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="family" /></span>
            <span className="visually-hidden">Select Society</span>
            <select name="society" defaultValue="">
              <option value="">Select Society</option>
              {societies.map((society) => <option key={society.id} value={society.name}>{society.name}</option>)}
            </select>
            <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="location" /></span>
            <span className="visually-hidden">Zone</span>
            <input name="zone" type="text" placeholder="Select Zone" />
          </label>
        </fieldset>

        <button className="parishioner-submit" type="submit">
          <span><FormIcon name="check" /></span>
          Register
        </button>
        {notice && <p className="parishioner-notice" role="status">{notice}</p>}
      </form>

      <div className="parishioner-leaves parishioner-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="parishioner-leaves parishioner-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="parishioner-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default ParishionerRegistration

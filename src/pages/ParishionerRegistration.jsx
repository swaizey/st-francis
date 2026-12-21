import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest, apiUpload } from '../api.js'
import useTurnstile from '../hooks/useTurnstile.js'
import usePublicSocieties from '../hooks/usePublicSocieties.js'
import './ParishionerRegistration.css'
import './AccountWideLayouts.css'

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
  const { societies: parishSocieties, loading: loadingSocieties, error: societiesError } = usePublicSocieties()
  const [maritalStatus, setMaritalStatus] = useState('Single')
  const [familyMembers, setFamilyMembers] = useState([])
  const [familyName, setFamilyName] = useState('')
  const [existingFamilies, setExistingFamilies] = useState([])
  const [selectedFamily, setSelectedFamily] = useState(null)
  const [createNewFamily, setCreateNewFamily] = useState(false)
  const [familyLookup, setFamilyLookup] = useState({ status: 'idle', message: '' })
  const [phone, setPhone] = useState('')
  const [profileImage, setProfileImage] = useState(null)
  const [profilePreview, setProfilePreview] = useState('')
  const [sacramentCertificates, setSacramentCertificates] = useState({})
  const [selectedSacraments, setSelectedSacraments] = useState([])
  const [selectedSocieties, setSelectedSocieties] = useState([])
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('info')
  const [submitting, setSubmitting] = useState(false)
  const uploadedFiles = useRef(new WeakMap())
  const hasUploads = Boolean(profileImage || Object.values(sacramentCertificates).some(Boolean))
  const {
    containerRef: signupContainerRef,
    error: signupTurnstileError,
    waitForToken: waitForSignupToken,
    reset: resetSignupTurnstile,
  } = useTurnstile('signup')
  const {
    containerRef: uploadContainerRef,
    error: uploadTurnstileError,
    waitForToken: waitForUploadToken,
    reset: resetUploadTurnstile,
  } = useTurnstile('parishioner_upload', hasUploads)

  useEffect(() => () => {
    if (profilePreview) URL.revokeObjectURL(profilePreview)
  }, [profilePreview])

  useEffect(() => {
    const name = familyName.trim()
    if (!name) return undefined

    let active = true
    const timeout = setTimeout(async () => {
      setFamilyLookup({ status: 'loading', message: '' })
      try {
        const result = await apiRequest('/api/v1/parishioners/families/search', {
          method: 'POST',
          body: { familyName: name },
        })
        if (
          !Array.isArray(result?.families)
          || result.families.some((family) => (
            typeof family?.familyName !== 'string'
            || !Array.isArray(family.members)
            || family.members.some((member) => typeof member?.name !== 'string')
          ))
        ) {
          throw new Error('The server returned an invalid family list.')
        }
        if (active) {
          setExistingFamilies(result.families)
          setFamilyLookup({ status: 'loaded', message: '' })
        }
      } catch (error) {
        if (active) {
          setExistingFamilies([])
          setFamilyLookup({ status: 'error', message: error.message })
        }
      }
    }, 350)

    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [familyName])

  const uploadRegistrationFile = async (file, category) => {
    const existingUpload = uploadedFiles.current.get(file)
    if (existingUpload) return existingUpload

    const turnstileToken = await waitForUploadToken()
    try {
      const upload = await apiUpload(
        '/api/v1/parishioners/upload',
        file,
        category,
        undefined,
        {},
        turnstileToken,
      )
      uploadedFiles.current.set(file, upload)
      return upload
    } finally {
      resetUploadTurnstile()
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice('')
    const form = event.currentTarget
    const formData = new FormData(form)
    if (familyLookup.status === 'loading' || familyLookup.status === 'error') {
      setNoticeType('error')
      setNotice(familyLookup.status === 'loading'
        ? 'Wait for the family search to finish before registering.'
        : 'Existing families could not be checked. Please try again.')
      return
    }
    if (existingFamilies.length > 0 && !selectedFamily && !createNewFamily) {
      setNoticeType('error')
      setNotice('Select an existing family or choose to register a new family.')
      return
    }
    if (maritalStatus === 'Married' && !selectedFamily && familyMembers.length === 0) {
      setNoticeType('error')
      setNotice('Add at least one family member to continue.')
      return
    }
    if (maritalStatus === 'Single' && !selectedFamily && !formData.get('motherName')?.trim() && !formData.get('fatherName')?.trim()) {
      setNoticeType('error')
      setNotice('Enter at least one parent name to continue.')
      return
    }
    setSubmitting(true)

    try {
      await apiRequest('/api/v1/parishioners/register', {
        method: 'POST',
        body: { phone: formData.get('phone'), checkPhoneOnly: true },
      })
      const profileMedia = profileImage
        ? await uploadRegistrationFile(profileImage, 'Parishioner Profile')
        : null
      const certificates = []
      for (const sacrament of selectedSacraments) {
        const file = sacramentCertificates[sacrament]
        if (file) {
          const upload = await uploadRegistrationFile(file, 'Sacrament Certificate')
          certificates.push({ sacrament, mediaId: upload.id })
        }
      }
      const turnstileToken = await waitForSignupToken()
      try {
        await apiRequest('/api/v1/parishioners/register', {
          method: 'POST',
          body: {
            fullName: formData.get('fullName'),
            phone: formData.get('phone'),
            familyName: formData.get('familyName'),
            selectedFamilyMembers: selectedFamily?.members.map((member) => member.name) ?? null,
            houseAddress: formData.get('houseAddress'),
            stateOfOrigin: formData.get('stateOfOrigin'),
            localGovernmentArea: formData.get('localGovernmentArea'),
            dateOfBirth: formData.get('dateOfBirth'),
            maritalStatus,
            roleInFamily: maritalStatus === 'Married' ? formData.get('roleInFamily') : null,
            motherName: maritalStatus === 'Single' ? formData.get('motherName') : null,
            fatherName: maritalStatus === 'Single' ? formData.get('fatherName') : null,
            familyMembers: maritalStatus === 'Married'
              ? familyMembers.map(({ name, gender, role }) => ({ name, gender, role }))
              : [],
            sacramentsReceived: selectedSacraments,
            societies: selectedSocieties,
            profileImageId: profileMedia?.id,
            sacramentCertificates: certificates,
            'cf-turnstile-response': turnstileToken,
          },
        })
      } finally {
        resetSignupTurnstile()
      }
      form.reset()
      setMaritalStatus('Single')
      setFamilyMembers([])
      setFamilyName('')
      setExistingFamilies([])
      setSelectedFamily(null)
      setCreateNewFamily(false)
      setFamilyLookup({ status: 'idle', message: '' })
      setPhone('')
      setProfileImage(null)
      setSacramentCertificates({})
      uploadedFiles.current = new WeakMap()
      setSelectedSacraments([])
      setSelectedSocieties([])
      setNoticeType('success')
      setNotice('Parishioner and family registration submitted successfully.')
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="parishioner-page">
      <header className="parishioner-appbar">
        <Link to="/" aria-label="Back to home">←</Link>
        <span>Parishioner Register</span>
        <Link to="/" aria-label="Home"><FormIcon name="home" /></Link>
      </header>
      <section className="parishioner-hero" aria-label="Welcome to St. Francis Parish">
        <div className="parishioner-hero-copy">
          <span>ST. FRANCIS CATHOLIC CHURCH</span>
          <h1>Growing Together in Faith</h1>
          <p>Join our parish family and help us keep your household connected.</p>
        </div>
      </section>

      <header className="parishioner-heading">
        <h1>Register as a Parishioner</h1>
        <p>Be part of our parish family</p>
        <p className="parishioner-registration-note">
          This form is for parish records only. Administrator accounts are provisioned from the server shell.
        </p>
      </header>

      <form className="parishioner-form" onSubmit={handleSubmit}>
        <fieldset className="parishioner-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="person" /></span><span>Personal Information</span></legend>

          <label className="profile-photo-picker" aria-label={profileImage ? 'Change profile photo' : 'Upload profile photo'}>
            {profilePreview
              ? <img className="parishioner-profile-preview" src={profilePreview} alt="Selected profile" />
              : <span className="profile-photo-placeholder" aria-hidden="true"><FormIcon name="person" /><i>＋</i></span>}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0] || null
                setProfileImage(file)
                setProfilePreview(file ? URL.createObjectURL(file) : '')
              }}
            />
            <span className="profile-photo-hint">{profileImage ? 'Change photo' : 'Add profile photo'}</span>
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="person" /></span>
            <span className="visually-hidden">Full Name</span>
            <input name="fullName" type="text" autoComplete="name" placeholder="Full Name" required />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="phone" /></span>
            <span className="visually-hidden">Phone</span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="home" /></span>
            <span className="visually-hidden">Address</span>
            <input name="houseAddress" type="text" autoComplete="street-address" placeholder="Address" required />
          </label>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="calendar" /></span>
            <span className="visually-hidden">Date of birth</span>
            <input name="dateOfBirth" type="date" autoComplete="bday" aria-label="Date of birth" required />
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

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="location" /></span>
            <span className="visually-hidden">Local Government Area</span>
            <input name="localGovernmentArea" type="text" placeholder="Local Government Area" required />
          </label>

        </fieldset>

        <fieldset className="parishioner-section family-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="family" /></span><span>Family Information</span></legend>

          <div className="registration-type-switch" role="radiogroup" aria-label="Marital status">
            {['Single', 'Married'].map((status) => (
              <label className={maritalStatus === status ? 'selected' : ''} key={status}>
                <input
                  type="radio"
                  name="maritalStatus"
                  value={status}
                  checked={maritalStatus === status}
                  onChange={() => setMaritalStatus(status)}
                />
                <FormIcon name={status === 'Single' ? 'person' : 'family'} />
                <span>{status}</span>
              </label>
            ))}
          </div>

          <label className="parishioner-field">
            <span className="parishioner-field-icon"><FormIcon name="family" /></span>
            <span className="visually-hidden">Family Name</span>
            <input
              name="familyName"
              type="text"
              placeholder="Family Name"
              value={familyName}
              onChange={(event) => {
                const value = event.target.value
                setFamilyName(value)
                setExistingFamilies([])
                setSelectedFamily(null)
                setCreateNewFamily(false)
                setFamilyLookup({ status: value.trim() ? 'loading' : 'idle', message: '' })
              }}
              required
            />
          </label>
          {familyLookup.status === 'loading' && <p className="family-search-feedback" role="status">Checking for existing families…</p>}
          {familyLookup.status === 'error' && <p className="family-search-feedback is-error" role="alert">Could not search families: {familyLookup.message}</p>}
          {familyLookup.status === 'loaded' && existingFamilies.length === 0 && (
            <p className="family-search-feedback" role="status">No existing family with this exact name was found. A new family will be created.</p>
          )}
          {existingFamilies.length > 0 && (
            <div className="existing-family-options" aria-label="Existing families with this name">
              <p>Select the matching family and its members, or explicitly create a separate family with the same name.</p>
              {existingFamilies.map((family, index) => (
                <button
                  className={`existing-family-option${selectedFamily === family ? ' selected' : ''}`}
                  key={`${family.familyName}-${index}`}
                  type="button"
                  aria-pressed={selectedFamily === family}
                  onClick={() => {
                    setSelectedFamily(family)
                    setCreateNewFamily(false)
                  }}
                >
                  <strong>{family.familyName}</strong>
                  <span>
                    {family.members.length
                      ? family.members.map((member) => member.name).join(', ')
                      : 'No family members listed'}
                  </span>
                </button>
              ))}
              <button
                className="create-separate-family"
                type="button"
                aria-pressed={createNewFamily}
                onClick={() => {
                  setSelectedFamily(null)
                  setCreateNewFamily(true)
                }}
              >
                Create a separate family with this name
              </button>
            </div>
          )}
          {selectedFamily && (
            <p className="family-search-feedback" role="status">
              Selected {selectedFamily.familyName}. Existing matching member names will not be added twice.
            </p>
          )}
          {createNewFamily && <p className="family-search-feedback" role="status">A separate family record will be created.</p>}

          {maritalStatus === 'Single' ? (
            <div className="family-members-list">
              <p className="parishioner-registration-note">
                {selectedFamily
                  ? 'Parent names are optional when joining an existing family; names already listed will not be duplicated.'
                  : 'Enter at least one parent’s name to add the registrant to their family record.'}
              </p>
              <label className="parishioner-field">
                <span className="parishioner-field-icon"><FormIcon name="parents" /></span>
                <span className="visually-hidden">Mother’s name</span>
                <input name="motherName" type="text" autoComplete="off" placeholder="Mother’s name (optional)" />
              </label>
              <label className="parishioner-field">
                <span className="parishioner-field-icon"><FormIcon name="parents" /></span>
                <span className="visually-hidden">Father’s name</span>
                <input name="fatherName" type="text" autoComplete="off" placeholder="Father’s name (optional)" />
              </label>
            </div>
          ) : (
            <>
              <label className="parishioner-field">
                <span className="parishioner-field-icon"><FormIcon name="family" /></span>
                <span className="visually-hidden">Registrant’s role in family</span>
                <select name="roleInFamily" defaultValue="" required>
                  <option value="" disabled>Your role in the family</option>
                  <option>Mother</option>
                  <option>Father</option>
                  <option>Child</option>
                  <option>Sister</option>
                  <option>Brother</option>
                  <option>Spouse</option>
                  <option>Other</option>
                </select>
                <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
              </label>
              <div className="family-members-list">
                <h3>{selectedFamily ? 'Additional family members (optional)' : 'Other family members'}</h3>
                {selectedFamily && <p className="parishioner-registration-note">You can add members not already listed. Duplicate names are skipped.</p>}
                {familyMembers.map((member, index) => (
                  <div className="family-member-row" key={member.id}>
                    <label className="parishioner-field">
                      <span className="parishioner-field-icon"><FormIcon name="person" /></span>
                      <span className="visually-hidden">Family member {index + 1} name</span>
                      <input value={member.name} onChange={(event) => setFamilyMembers((current) => current.map((item) => item.id === member.id ? { ...item, name: event.target.value } : item))} placeholder={`Family member ${index + 1} name`} required />
                    </label>
                    <label className="parishioner-field family-gender-field">
                      <span className="visually-hidden">Family member {index + 1} gender</span>
                      <select value={member.gender} onChange={(event) => setFamilyMembers((current) => current.map((item) => item.id === member.id ? { ...item, gender: event.target.value } : item))} required>
                        <option value="" disabled>Gender</option>
                        <option>Female</option><option>Male</option><option>Prefer not to say</option>
                      </select>
                      <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
                    </label>
                    <label className="parishioner-field family-role-field">
                      <span className="visually-hidden">Family member {index + 1} role</span>
                      <select value={member.role} onChange={(event) => setFamilyMembers((current) => current.map((item) => item.id === member.id ? { ...item, role: event.target.value } : item))} required>
                        <option value="" disabled>Family role</option>
                        <option>Child</option><option>Mother</option><option>Father</option><option>Sister</option><option>Brother</option><option>Spouse</option><option>Other</option>
                      </select>
                      <span className="parishioner-select-chevron"><FormIcon name="chevron" /></span>
                    </label>
                    <button className="remove-family-member" type="button" aria-label={`Remove family member ${index + 1}`} onClick={() => setFamilyMembers((current) => current.filter((item) => item.id !== member.id))}>×</button>
                  </div>
                ))}
                <button className="add-family-member" type="button" disabled={familyMembers.length >= 30} onClick={() => setFamilyMembers((current) => [...current, { id: crypto.randomUUID(), name: '', gender: '', role: '' }])}>＋ Add family member</button>
              </div>
            </>
          )}
        </fieldset>

        <fieldset className="parishioner-section compact-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="sacrament" /></span><span>Sacraments Received</span></legend>
          <div className="sacrament-options">
            {sacraments.map((sacrament) => {
              const selected = selectedSacraments.includes(sacrament)
              return (
                <div className={`sacrament-option ${selected ? 'selected' : ''}`} key={sacrament}>
                  <label>
                    <input type="checkbox" checked={selected} onChange={() => setSelectedSacraments((current) => selected ? current.filter((item) => item !== sacrament) : [...current, sacrament])} />
                    <span>{sacrament}</span>
                  </label>
                  {selected && <label className="certificate-upload"><span>{sacramentCertificates[sacrament]?.name || 'Add certificate (optional)'}</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setSacramentCertificates((current) => ({ ...current, [sacrament]: event.target.files?.[0] || null }))} /><strong>Upload</strong></label>}
                </div>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="parishioner-section compact-section">
          <legend><span className="parishioner-section-icon"><FormIcon name="family" /></span><span>Society Membership</span></legend>
          <p className="parishioner-registration-note">Select any parish societies this parishioner belongs to.</p>
          <div className="sacrament-options">
            {loadingSocieties && <p className="parishioner-registration-note" role="status">Loading societies…</p>}
            {!loadingSocieties && societiesError && <p className="parishioner-registration-note" role="alert">Societies could not be loaded: {societiesError}</p>}
            {parishSocieties.map((society) => {
              const selected = selectedSocieties.includes(society.name)
              return (
                <label className={`sacrament-option society-option ${selected ? 'selected' : ''}`} key={society.id}>
                  <span>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => setSelectedSocieties((current) => selected
                        ? current.filter((item) => item !== society.name)
                        : [...current, society.name])}
                    />
                    {society.name}
                  </span>
                  <small>{society.tagline || society.category}</small>
                </label>
              )
            })}
            {!loadingSocieties && !societiesError && parishSocieties.length === 0 && (
              <p className="parishioner-registration-note">There are no active societies available to select.</p>
            )}
          </div>
        </fieldset>

        {hasUploads && (
          <div className="parishioner-registration-note">
            <p>Complete a fresh security check for each profile or certificate upload.</p>
            <div ref={uploadContainerRef} />
            {uploadTurnstileError && <p role="alert">{uploadTurnstileError}</p>}
          </div>
        )}
        <div ref={signupContainerRef} />
        {signupTurnstileError && <p className="parishioner-notice error" role="alert">{signupTurnstileError}</p>}
        <button className="parishioner-submit" type="submit" disabled={submitting || familyLookup.status === 'loading'}>
          <span><FormIcon name="check" /></span>
          {submitting ? 'Submitting...' : 'Register'}
        </button>
        {notice && <p className={`parishioner-notice ${noticeType}`} role="status" aria-live="polite">{notice}</p>}
      </form>

      <div className="parishioner-leaves parishioner-leaves-left" aria-hidden="true"><i /><i /><i /></div>
      <div className="parishioner-leaves parishioner-leaves-right" aria-hidden="true"><i /><i /><i /></div>
      <div className="parishioner-home-indicator" aria-hidden="true" />
    </main>
  )
}

export default ParishionerRegistration

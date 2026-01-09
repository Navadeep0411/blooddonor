import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Layout/Header'
import DonorCard from '../components/Patient/DonorCard'
import { searchAvailableDonors } from '../services/api'
import './FindBlood.css'

const FindBlood = () => {
  const { user, profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [searchData, setSearchData] = useState({
    blood_group: '',
    location: '',
    pincode: ''
  })
  const [donors, setDonors] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  // Require authentication for searching (RLS policy handles filtering for is_available_to_donate = true)
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
  }, [user, authLoading, navigate])

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  const validateSearch = () => {
    if (!searchData.blood_group) {
      setError('Please select a blood group')
      return false
    }
    if (!searchData.pincode || searchData.pincode.length !== 6 || !/^\d{6}$/.test(searchData.pincode)) {
      setError('Pincode is required and must be exactly 6 digits')
      return false
    }
    return true
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    setHasSearched(false)

    if (!validateSearch()) {
      return
    }

    setLoading(true)

    try {
      const results = await searchAvailableDonors(searchData.blood_group, searchData.pincode)
      setDonors(results)
      setHasSearched(true)
      if (results.length === 0) {
        setError('No donors found in your area with this blood group')
      }
    } catch (error) {
      setError(error.message || 'Failed to search donors')
      setDonors([])
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'pincode') {
      const cleaned = value.replace(/\D/g, '').slice(0, 6)
      setSearchData(prev => ({ ...prev, [name]: cleaned }))
    } else {
      setSearchData(prev => ({ ...prev, [name]: value }))
    }
  }

  if (authLoading) {
    return (
      <>
        <Header />
        <div style={{ padding: '2rem', textAlign: 'center', color: '#ffffff', minHeight: '100vh' }}>
          Loading...
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="find-blood-page">
        <div className="find-blood-container">
          <div className="search-header">
            <div className="header-hearts">
              <svg className="heart-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#DC2626"/>
              </svg>
            </div>
            <h1 className="search-title">Find Blood Donors</h1>
            <p className="search-subtitle">Search for available blood donors and blood banks in your area.</p>
          </div>

          <div className="search-card">
            <form onSubmit={handleSearch} className="search-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="blood_group" className="form-label">Blood Type</label>
                  <div className="select-wrapper">
                    <select
                      id="blood_group"
                      name="blood_group"
                      className="form-input"
                      value={searchData.blood_group}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select blood type</option>
                      {bloodGroups.map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                    <svg className="dropdown-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 9l6 6 6-6" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="location" className="form-label">Location</label>
                  <div className="input-with-icon">
                    <svg className="location-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="10" r="3" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      className="form-input"
                      placeholder="Enter your address"
                      value={searchData.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pincode" className="form-label">Pincode</label>
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    className="form-input"
                    placeholder="Enter 6-digit pincode"
                    value={searchData.pincode}
                    onChange={handleChange}
                    required
                    maxLength={6}
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button type="submit" className="search-btn" disabled={loading}>
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {loading ? 'Searching...' : 'Search for Blood'}
              </button>
            </form>
          </div>

          {hasSearched && (
            <div className="results-section">
              <h2 className="results-title">
                {donors.length > 0 ? `Found ${donors.length} Donor${donors.length > 1 ? 's' : ''}` : 'No Donors Found'}
              </h2>
              <div className="donors-grid">
                {donors.map(donor => (
                  <DonorCard key={donor.id} donor={donor} />
                ))}
              </div>
            </div>
          )}

          <div className="urgent-help">
            <div className="urgent-content">
              <h2 className="urgent-title">Need Urgent Help?</h2>
              <p className="urgent-description">Our emergency support team is available 24/7 to assist you.</p>
              <a href="tel:+911234567890" className="emergency-btn">
                <svg className="phone-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Call Emergency Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default FindBlood


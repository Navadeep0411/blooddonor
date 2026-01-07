import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Layout/Header'
import { createDonorProfile, getDonorByUserId, updateDonorProfile } from '../services/api'
import './DonorRegister.css'

const DonorRegister = () => {
  const { user, profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    location: '',
    pincode: '',
    blood_group: '',
    phone: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [existingDonor, setExistingDonor] = useState(null)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    } else if (!authLoading && profile?.role !== 'donor') {
      navigate('/register')
    }
  }, [user, profile, authLoading, navigate])

  useEffect(() => {
    if (user && profile?.role === 'donor') {
      loadDonorProfile()
      setFormData(prev => ({
        ...prev,
        email: user.email || '',
        pincode: profile.pincode || ''
      }))
    }
  }, [user, profile])

  const loadDonorProfile = async () => {
    try {
      const donor = await getDonorByUserId(user.id)
      if (donor) {
        setExistingDonor(donor)
        setFormData({
          full_name: donor.full_name || '',
          email: user.email || '',
          password: '',
          location: donor.location || '',
          pincode: donor.pincode || '',
          blood_group: donor.blood_group || '',
          phone: donor.phone || ''
        })
      }
    } catch (error) {
      console.error('Error loading donor profile:', error)
    }
  }

  const validateForm = () => {
    if (!formData.full_name.trim()) {
      setError('Full name is required')
      return false
    }
    if (!formData.location.trim()) {
      setError('Location is required')
      return false
    }
    if (!formData.pincode || formData.pincode.length !== 6 || !/^\d{6}$/.test(formData.pincode)) {
      setError('Pincode must be exactly 6 digits')
      return false
    }
    if (!formData.blood_group) {
      setError('Blood group is required')
      return false
    }
    if (!formData.phone) {
      setError('Phone number is required')
      return false
    }
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(formData.phone.replace(/\D/g, ''))) {
      setError('Phone number must be 10 digits')
      return false
    }
    return true
  }

  const formatPhone = (phone) => {
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.length <= 10) {
      return cleaned
    }
    return cleaned.slice(0, 10)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'phone') {
      setFormData(prev => ({ ...prev, [name]: formatPhone(value) }))
    } else if (name === 'pincode') {
      const cleaned = value.replace(/\D/g, '').slice(0, 6)
      setFormData(prev => ({ ...prev, [name]: cleaned }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const phoneFormatted = `+91${formData.phone.replace(/\D/g, '')}`
      const donorData = {
        user_id: user.id,
        full_name: formData.full_name.trim(),
        blood_group: formData.blood_group,
        location: formData.location.trim(),
        pincode: formData.pincode,
        phone: phoneFormatted
      }

      if (existingDonor) {
        await updateDonorProfile(user.id, donorData)
        setSuccess('Donor profile updated successfully!')
      } else {
        await createDonorProfile(donorData)
        setSuccess('Donor registration completed successfully!')
      }

      setTimeout(() => {
        navigate('/find-blood')
      }, 2000)
    } catch (error) {
      setError(error.message || 'Failed to save donor profile')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return <div>Loading...</div>
  }

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

  return (
    <>
      <Header />
      <div className="donor-register-page">
        <div className="donor-register-container">
          <div className="donor-header">
            <div className="badge">
              <svg className="badge-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Join Our Donor Network</span>
            </div>
            <h1 className="donor-title">Be a Lifesaver - Register as a Blood Donor</h1>
            <p className="donor-subtitle">
              Your decision to donate blood can save multiple lives. Register today and become part of our life-saving community.
            </p>
          </div>

          <div className="donor-content">
            <div className="donor-form-section">
              <h2 className="section-title">Donor Registration</h2>
              <form onSubmit={handleSubmit} className="donor-form">
                <div className="form-group">
                  <label htmlFor="full_name" className="form-label">Full Name</label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-input"
                    value={formData.email}
                    disabled
                  />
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
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="pincode" className="form-label">Pincode</label>
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    className="form-input"
                    placeholder="Enter 6-digit pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    required
                    maxLength={6}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="blood_group" className="form-label">Blood Type</label>
                  <select
                    id="blood_group"
                    name="blood_group"
                    className="form-input"
                    value={formData.blood_group}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select blood type</option>
                    {bloodGroups.map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">Phone Number</label>
                  <div className="phone-input">
                    <span className="phone-prefix">+91</span>
                    <input
                      type="text"
                      id="phone"
                      name="phone"
                      className="form-input"
                      placeholder="Enter 10-digit phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      maxLength={10}
                    />
                  </div>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Saving...' : existingDonor ? 'Update Profile' : 'Register as Donor'}
                </button>
              </form>
            </div>

            <div className="benefits-section">
              <h2 className="section-title">Why Register?</h2>
              <div className="benefit-cards">
                <div className="benefit-card">
                  <svg className="benefit-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#DC2626"/>
                  </svg>
                  <h3 className="benefit-title">Save Lives</h3>
                  <p className="benefit-description">Your donation helps up to 3 people in need.</p>
                </div>

                <div className="benefit-card">
                  <svg className="benefit-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <h3 className="benefit-title">Get Notified</h3>
                  <p className="benefit-description">AI alerts you when someone near you needs blood.</p>
                </div>

                <div className="benefit-card">
                  <svg className="benefit-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#DC2626"/>
                  </svg>
                  <h3 className="benefit-title">Stay Healthy</h3>
                  <p className="benefit-description">Blood donation boosts immunity and heart health.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default DonorRegister


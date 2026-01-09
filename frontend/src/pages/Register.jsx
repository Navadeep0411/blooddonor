import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Layout/Header'
import './Register.css'

const Register = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [full_name, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [blood_group, setBloodGroup] = useState('')
  const [pincode, setPincode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const validateForm = () => {
    if (!full_name.trim()) {
      setError('Full name is required')
      return false
    }
    if (!email) {
      setError('Email is required')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address')
      return false
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters')
      return false
    }
    if (!phone || phone.replace(/\D/g, '').length !== 10) {
      setError('Phone number is required and must be 10 digits')
      return false
    }
    if (!blood_group) {
      setError('Blood group is required')
      return false
    }
    if (!pincode || pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
      setError('Pincode is required and must be exactly 6 digits')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setLoading(true)
    const { user, error: signUpError } = await signUp(full_name, email, password, phone, blood_group, pincode)

    if (signUpError) {
      setError(signUpError)
      setLoading(false)
      return
    }

    if (user) {
      navigate('/dashboard') // Redirect to the new dashboard page
    }
    setLoading(false)
  }

  return (
    <>
      <Header />
      <div className="register-page">
        <div className="register-container">
          <div className="heart-icon-large">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#DC2626"/>
              <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="register-title">Create your account</h1>
          <Link to="/login" className="sign-in-link">Or sign in to your account</Link>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label htmlFor="full_name" className="form-label">Full Name</label>
              <input
                type="text"
                id="full_name"
                className="form-input"
                placeholder="Enter your full name"
                value={full_name}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email address</label>
              <input
                type="email"
                id="email"
                className="form-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                type="password"
                id="password"
                className="form-input"
                placeholder="Enter your password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pincode" className="form-label">Pincode</label>
              <input
                type="text"
                id="pincode"
                className="form-input"
                placeholder="Enter 6-digit pincode"
                value={pincode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                  setPincode(value)
                }}
                required
                maxLength={6}
              />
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
                  value={phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
                    setPhone(value)
                  }}
                  required
                  maxLength={10}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="blood_group" className="form-label">Blood Type</label>
              <select
                id="blood_group"
                name="blood_group"
                className="form-input"
                value={blood_group}
                onChange={(e) => setBloodGroup(e.target.value)}
                required
              >
                <option value="">Select blood type</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="create-account-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </>
  )
}

export default Register


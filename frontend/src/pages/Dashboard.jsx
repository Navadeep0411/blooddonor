import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Layout/Header'
import { updateProfile } from '../services/api'
import './Dashboard.css'

const Dashboard = () => {
  const { user, profile, loading: authLoading, updateAvailabilityStatus } = useAuth()
  const navigate = useNavigate()
  const [isAvailable, setIsAvailable] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [localLoading, setLocalLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    } else if (!authLoading && profile) {
      setIsAvailable(profile.is_available_to_donate)
    }
  }, [user, profile, authLoading, navigate])

  const handleToggleAvailability = async () => {
    if (!user || !profile) return

    setLocalLoading(true)
    const newStatus = !isAvailable
    const { error } = await updateAvailabilityStatus(user.id, newStatus)

    if (error) {
      setStatusMessage(`Error updating status: ${error}`)
    } else {
      setIsAvailable(newStatus)
      setStatusMessage(`Donation status updated to ${newStatus ? 'ACTIVE' : 'INACTIVE'}.`)
    }
    setLocalLoading(false)

    setTimeout(() => setStatusMessage(''), 3000)
  }

  if (authLoading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#ffffff', minHeight: '100vh' }}>
        <Header />
        <div style={{ marginTop: '4rem' }}>Loading dashboard...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  if (!profile) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#ffffff', minHeight: '100vh' }}>
        <Header />
        <p style={{ marginTop: '4rem', color: 'rgba(255, 255, 255, 0.8)' }}>Loading your profile...</p>
      </div>
    )
  }

  return (
    <>
      <Header />
      <div className="dashboard-page">
        <div className="dashboard-container">
          <h1 className="dashboard-title">Welcome, {profile.full_name || 'User'}</h1>

          <div className="user-details-card">
            <h2>Your Profile</h2>
            <p><strong>Email:</strong> {profile.email || 'Not set'}</p>
            <p><strong>Phone:</strong> {profile.phone || 'Not set'}</p>
            <p><strong>Blood Group:</strong> {profile.blood_group || 'Not set'}</p>
            <p><strong>Pincode:</strong> {profile.pincode || 'Not set'}</p>
          </div>

          <div className="availability-card">
            <h2>Donation Availability</h2>
            <div className="availability-toggle">
              <span className="status-label">Status: </span>
              <span className={`status-indicator ${isAvailable ? 'active' : 'inactive'}`}>
                {isAvailable ? 'Active to Donate' : 'Not Active'}
              </span>
              <button
                onClick={handleToggleAvailability}
                className={`toggle-btn ${isAvailable ? 'active' : 'inactive'}`}
                disabled={localLoading}
              >
                {localLoading ? 'Updating...' : (isAvailable ? 'Turn OFF' : 'Turn ON')}
              </button>
            </div>
            {statusMessage && <p className="status-message">{statusMessage}</p>}
          </div>

          <div className="dashboard-actions">
            <button onClick={() => navigate('/find-blood')} className="action-btn">
              Find Blood Donors
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Dashboard

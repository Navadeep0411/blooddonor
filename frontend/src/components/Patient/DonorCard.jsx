import './DonorCard.css'

const DonorCard = ({ donor }) => {
  const handleContact = () => {
    window.location.href = `tel:${donor.phone}`
  }

  return (
    <div className="donor-card">
      <div className="donor-info">
        <h3 className="donor-name">{donor.full_name}</h3>
        <div className="donor-details">
          <div className="detail-item">
            <span className="detail-label">Blood Group:</span>
            <span className="detail-value blood-group">{donor.blood_group}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Location:</span>
            <span className="detail-value">{donor.location}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Pincode:</span>
            <span className="detail-value">{donor.pincode}</span>
          </div>
        </div>
      </div>
      <button onClick={handleContact} className="contact-btn">
        <svg className="phone-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Contact
      </button>
    </div>
  )
}

export default DonorCard


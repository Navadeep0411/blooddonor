import { useNavigate } from 'react-router-dom'
import Header from '../components/Layout/Header'
import './Donate.css'

const Donate = () => {
  const navigate = useNavigate()

  return (
    <>
      <Header />
      <div className="donate-page">
        <div className="donate-container">
          <h1 className="donate-title">Become a Blood Donor</h1>
          <p className="donate-description">
            Register today to join our network of life-savers and help those in need.
          </p>
          <button onClick={() => navigate('/donor-register')} className="register-donor-btn">
            Register as Donor
          </button>
        </div>
      </div>
    </>
  )
}

export default Donate


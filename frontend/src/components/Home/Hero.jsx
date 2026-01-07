import { Link } from 'react-router-dom'
import './Hero.css'

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-background"></div>
      <div className="hero-content">
        <div className="hero-tagline">
          <svg className="heart-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#DC2626"/>
          </svg>
          <span>Save Lives Today</span>
        </div>
        <h1 className="hero-heading">
          Donate Blood, <span className="highlight-red">Save Lives</span>
        </h1>
        <p className="hero-description">
          Connect with blood donors and hospitals in your area. Every donation counts towards saving a precious life.
        </p>
        <div className="hero-buttons">
          <Link to="/donor-register" className="btn-donor">Become a Donor</Link>
          <Link to="/find-blood" className="btn-find-blood">Find Blood Now</Link>
        </div>
      </div>
    </section>
  )
}

export default Hero


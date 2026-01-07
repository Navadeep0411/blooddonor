import './StatsCards.css'

const StatsCards = () => {
  return (
    <section className="stats-section">
      <div className="stats-container">
        <div className="stat-card">
          <svg className="stat-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#DC2626"/>
          </svg>
          <h3 className="stat-title">People Saved</h3>
        </div>
        <div className="stat-card">
          <svg className="stat-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#DC2626"/>
          </svg>
          <h3 className="stat-title">Donors</h3>
        </div>
        <div className="stat-card">
          <svg className="stat-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#DC2626"/>
            <rect x="4" y="8" width="16" height="2" fill="#DC2626"/>
            <rect x="4" y="12" width="16" height="2" fill="#DC2626"/>
          </svg>
          <h3 className="stat-title">Collaborated Hospitals</h3>
        </div>
      </div>
    </section>
  )
}

export default StatsCards


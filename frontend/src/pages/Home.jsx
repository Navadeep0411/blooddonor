import Header from '../components/Layout/Header'
import Hero from '../components/Home/Hero'
import StatsCards from '../components/Home/StatsCards'
import './Home.css'

const Home = () => {
  return (
    <>
      <Header />
      <main className="home-page">
        <Hero />
        <StatsCards />
      </main>
    </>
  )
}

export default Home


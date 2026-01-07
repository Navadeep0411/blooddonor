import Header from '../components/Layout/Header'
import Hero from '../components/Home/Hero'
import StatsCards from '../components/Home/StatsCards'
import Chatbot from '../components/Chatbot/Chatbot'
import './Home.css'

const Home = () => {
  return (
    <>
      <Header />
      <main className="home-page">
        <Hero />
        <StatsCards />
      </main>
      <Chatbot />
    </>
  )
}

export default Home


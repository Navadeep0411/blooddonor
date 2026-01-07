import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import DonorRegister from './pages/DonorRegister'
import FindBlood from './pages/FindBlood'
import Donate from './pages/Donate'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/donor-register" element={<DonorRegister />} />
          <Route path="/find-blood" element={<FindBlood />} />
          <Route path="/donate" element={<Donate />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'

// Layout
import Layout from './components/layout/Layout'

// Pages
import Home from './pages/Home'
import Verify from './pages/Verify'
import Dashboard from './pages/Dashboard'
import VerificationCallback from './pages/VerificationCallback'
import Login from './pages/Login'
import DiditResponses from './pages/DiditResponses'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/callback" element={<VerificationCallback />} />
          <Route path="/login" element={<Login />} />
          <Route path="/didit-responses" element={<DiditResponses />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

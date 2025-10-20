import './App.css'
import Home from './pages/Home.jsx'
import Conversation from './pages/Conversation.jsx'
import { Routes, Route } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/chat/:id" element={<Conversation />} />
    </Routes>
  )
}

export default App
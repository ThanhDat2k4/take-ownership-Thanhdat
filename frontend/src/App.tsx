import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Header from './components/Header'
import Home from './pages/Home'

export default function App() {
  // cartCount will be wired properly in Phase 3 (cart)
  const [cartCount] = useState(0)

  return (
    <BrowserRouter>
      <Header cartCount={cartCount} />
      <Routes>
        <Route path="/" element={<Home />} />
        {/* Phase 3+: product detail, cart, checkout, admin */}
      </Routes>
    </BrowserRouter>
  )
}

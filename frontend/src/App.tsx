import { BrowserRouter, Routes, Route } from 'react-router-dom'

function Home() {
  return (
    <main style={{ padding: '2rem' }}>
      <h1>Take Ownership</h1>
      <p className="accent" style={{ marginTop: '0.5rem', fontSize: '1.1rem' }}>
        Thiết bị đã qua sử dụng, chất lượng kiểm chứng.
      </p>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

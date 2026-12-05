import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { listProducts, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Phone' },
  { value: 'may-tinh-bang', label: 'Tablet' },
  { value: 'phu-kien', label: 'Accessory' },
]

const GRADES = [
  { value: '', label: 'All grades' },
  { value: 'A', label: 'A — Like new' },
  { value: 'B', label: 'B — Light wear' },
  { value: 'C', label: 'C — Visible wear' },
  { value: 'Parts', label: 'Parts' },
]

const SORTS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price: low → high' },
  { value: 'price_desc', label: 'Price: high → low' },
  { value: 'battery_desc', label: 'Battery: best first' },
]

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')

  useEffect(() => {
    setLoading(true)
    setError(null)
    listProducts({ search, category, grade, sort })
      .then(setProducts)
      .catch(() => setError('Could not load products.'))
      .finally(() => setLoading(false))
  }, [search, category, grade, sort])

  return (
    <div style={{ padding: '1.5rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Filters */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.5rem',
          alignItems: 'center',
        }}
      >
        <input
          type="search"
          placeholder="Search products…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={selectStyle}>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={selectStyle}>
          {GRADES.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={selectStyle}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {loading && <p style={{ color: '#073B4C' }}>Loading…</p>}
      {error && <p style={{ color: '#EF476F' }}>{error}</p>}

      {/* Product grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {products.map(p => (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transition: 'box-shadow 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(7,59,76,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
            >
              <img
                src={imageUrl(p.photo)}
                alt={p.name}
                style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                onError={e => { (e.target as HTMLImageElement).src = '/placeholder.svg' }}
              />
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 600, lineHeight: 1.3 }}>{p.name}</h2>
                <GradeBadge grade={p.grade} />
                {p.battery !== null && <BatteryBar value={p.battery} />}
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}><Money amount={p.price} /></span>
                  {p.stock === 0 && (
                    <span style={{ color: '#EF476F', fontSize: '0.8rem', fontWeight: 600 }}>Sold out</span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1.5px solid #CDD8DB',
  fontSize: '0.9rem',
  fontFamily: 'Instrument Sans, sans-serif',
  color: '#073B4C',
  background: '#fff',
  minWidth: '200px',
  outline: 'none',
}

const selectStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: '8px',
  border: '1.5px solid #CDD8DB',
  fontSize: '0.9rem',
  fontFamily: 'Instrument Sans, sans-serif',
  color: '#073B4C',
  background: '#fff',
  cursor: 'pointer',
}

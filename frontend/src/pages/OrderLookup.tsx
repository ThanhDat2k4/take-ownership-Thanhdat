import { useState } from 'react'
import { formatVND } from '../api'

interface OrderLine { product_name: string; quantity: number; unit_price: number }
interface Order {
  order_code: string; customer_name: string; status: string
  total: number; shipping_fee: number; created_at: string | null; lines: OrderLine[]
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!phone.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/orders/lookup?phone=${encodeURIComponent(phone.trim())}`)
      if (!res.ok) throw new Error('Not found')
      setOrders(await res.json())
    } catch {
      setOrders([])
      setError('No orders found for this phone number.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '560px', margin: '3rem auto', padding: '0 1.5rem' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Track your order</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input
          value={phone} onChange={e => setPhone(e.target.value)}
          placeholder="Enter phone number (0901234567)"
          style={{
            flex: 1, padding: '10px 12px', borderRadius: '8px',
            border: '1.5px solid #CDD8DB', fontSize: '0.9rem',
            fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C',
          }}
          inputMode="tel"
        />
        <button type="submit" disabled={loading} style={{
          padding: '10px 20px', background: '#073B4C', color: '#fff',
          border: 'none', borderRadius: '8px', cursor: 'pointer',
          fontFamily: 'Instrument Sans, sans-serif', fontWeight: 600,
        }}>
          {loading ? '…' : 'Search'}
        </button>
      </form>

      {error && <p style={{ color: '#EF476F', fontSize: '0.9rem' }}>{error}</p>}

      {orders && orders.length === 0 && !error && (
        <p style={{ color: '#888' }}>No orders found.</p>
      )}

      {orders && orders.map(o => (
        <div key={o.order_code} style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span className="mono" style={{ fontWeight: 700, color: '#073B4C' }}>{o.order_code}</span>
            <span style={{
              padding: '2px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700,
              background: o.status === 'Completed' ? '#CDD8DB' : o.status === 'Cancelled' ? '#EF476F' : '#06D6A0',
              color: o.status === 'Cancelled' ? '#fff' : '#073B4C',
            }}>{o.status}</span>
          </div>
          {o.lines.map((l, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#444', padding: '2px 0' }}>
              <span>{l.product_name} ×{l.quantity}</span>
              <span>{formatVND(l.unit_price * l.quantity)}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid #F0F4F5', marginTop: '0.5rem', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total</span>
            <span className="mono">{formatVND(o.total)}</span>
          </div>
          {o.created_at && (
            <div style={{ fontSize: '0.78rem', color: '#888', marginTop: '4px' }}>
              {o.created_at.slice(0, 10)}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

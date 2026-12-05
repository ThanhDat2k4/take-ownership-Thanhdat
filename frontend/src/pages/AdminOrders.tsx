import { useState, useEffect } from 'react'
import { adminListOrders, adminUpdateOrderStatus, formatVND, type AdminOrder } from '../api'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS_STYLE: Record<string, React.CSSProperties> = {
  New:       { background: '#06D6A0', color: '#073B4C' },
  Shipping:  { background: '#118AB2', color: '#fff' },
  Completed: { background: '#CDD8DB', color: '#073B4C' },
  Cancelled: { background: '#EF476F', color: '#fff' },
}

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLE[status] ?? { background: '#CDD8DB', color: '#073B4C' }
  return (
    <span style={{ ...style, padding: '2px 8px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700 }}>
      {status}
    </span>
  )
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<number | null>(null)

  function load() {
    adminListOrders().then(setOrders).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleStatusChange(order: AdminOrder, newStatus: string) {
    if (newStatus === order.status) return
    setUpdating(order.id)
    try {
      const updated = await adminUpdateOrderStatus(order.id, newStatus)
      setOrders(prev => prev.map(o => o.id === order.id ? updated : o))
    } catch {
      alert('Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div style={{ padding: '1.5rem 2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>Orders</h1>

      {loading && <p>Loading…</p>}

      <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: '#F0F4F5', textAlign: 'left' }}>
              {['Order code', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Change status'].map(h => (
                <th key={h} style={{ padding: '10px 12px', fontWeight: 600, color: '#073B4C' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && !loading && (
              <tr><td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>No orders yet</td></tr>
            )}
            {orders.map((o, i) => (
              <tr key={o.id} style={{ borderTop: i === 0 ? 'none' : '1px solid #F0F4F5' }}>
                <td style={{ padding: '10px 12px' }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '0.82rem', color: '#073B4C' }}>
                    {o.order_code}
                  </span>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ fontWeight: 500 }}>{o.customer_name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }} className="mono">{o.customer_phone}</div>
                </td>
                <td style={{ padding: '10px 12px', color: '#555', fontSize: '0.82rem' }}>
                  {o.lines.map(l => (
                    <div key={l.product_id}>{l.product_name} ×{l.quantity}</div>
                  ))}
                </td>
                <td style={{ padding: '10px 12px', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>
                  {formatVND(o.total)}
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <StatusBadge status={o.status} />
                </td>
                <td style={{ padding: '10px 12px', color: '#666', fontSize: '0.82rem' }}>
                  {o.created_at ? o.created_at.slice(0, 10) : '—'}
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <select
                    value={o.status}
                    disabled={updating === o.id}
                    onChange={e => handleStatusChange(o, e.target.value)}
                    style={{
                      padding: '5px 8px', borderRadius: '7px',
                      border: '1.5px solid #CDD8DB', fontSize: '0.82rem',
                      fontFamily: 'Instrument Sans, sans-serif',
                      color: '#073B4C', background: '#fff', cursor: 'pointer',
                      opacity: updating === o.id ? 0.5 : 1,
                    }}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { adminOverview, imageUrl, formatVND, type Overview } from '../api'
import GradeBadge from '../components/GradeBadge'

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null)

  useEffect(() => { adminOverview().then(setData) }, [])

  if (!data) return <div style={{ padding: '2rem' }}>Loading…</div>

  return (
    <div style={{ padding: '1.5rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>Overview</h1>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Revenue (not cancelled)" value={formatVND(data.revenue)} color="#06D6A0" />
        <StatCard label="Total orders" value={String(data.order_count)} color="#FFC145" />
        <StatCard label="Low stock items" value={String(data.low_stock.length)} color="#EF476F" />
      </div>

      {/* Low stock table */}
      {data.low_stock.length > 0 && (
        <>
          <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: '#EF476F' }}>
            Low stock (≤ 3)
          </h2>
          <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ background: '#F0F4F5' }}>
                  {['Photo', 'Name', 'Grade', 'Stock'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: '#073B4C' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.low_stock.map((p, i) => (
                  <tr key={p.id} style={{ borderTop: i === 0 ? 'none' : '1px solid #F0F4F5' }}>
                    <td style={{ padding: '8px 12px' }}>
                      <img src={imageUrl(p.photo)} alt="" style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 5 }}
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    </td>
                    <td style={{ padding: '8px 12px', fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: '8px 12px' }}><GradeBadge grade={p.grade} /></td>
                    <td style={{ padding: '8px 12px' }}>
                      <span className="mono" style={{ fontWeight: 700, color: p.stock === 0 ? '#EF476F' : '#FFC145' }}>
                        {p.stock === 0 ? 'Sold out' : p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', borderLeft: `4px solid ${color}` }}>
      <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '6px' }}>{label}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: '#073B4C' }}>
        {value}
      </div>
    </div>
  )
}

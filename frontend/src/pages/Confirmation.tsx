import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Money from '../components/Money'

interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

interface Order {
  order_code: string
  customer_name: string
  shipping_fee: number
  total: number
  status: string
  lines: OrderLine[]
}

export default function Confirmation() {
  const { orderCode } = useParams<{ orderCode: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!orderCode) return
    fetch(`/api/orders/${orderCode}`)
      .then(r => r.ok ? r.json() : Promise.reject('Not found'))
      .then(setOrder)
      .catch(() => setError('Order not found.'))
  }, [orderCode])

  if (error) return <div style={{ padding: '2rem', color: '#EF476F' }}>{error}</div>
  if (!order) return <div style={{ padding: '2rem' }}>Loading…</div>

  return (
    <div style={{ maxWidth: '520px', margin: '3rem auto', padding: '0 1.5rem', textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✓</div>
      <h1 style={{ marginBottom: '0.5rem', color: '#073B4C' }}>Order placed!</h1>
      <p style={{ color: '#555', marginBottom: '1.5rem' }}>
        Thank you, {order.customer_name}. We'll be in touch soon.
      </p>

      <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', textAlign: 'left', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'baseline' }}>
          <span style={{ fontWeight: 600 }}>Order code</span>
          <span className="mono" style={{ background: '#F0F4F5', padding: '4px 10px', borderRadius: '6px', fontWeight: 700, fontSize: '1rem', color: '#073B4C' }}>
            {order.order_code}
          </span>
        </div>

        {order.lines.map(l => (
          <div key={l.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#444', padding: '3px 0' }}>
            <span>{l.product_name} × {l.quantity}</span>
            <Money amount={l.unit_price * l.quantity} />
          </div>
        ))}

        <div style={{ borderTop: '1px solid #F0F4F5', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#444' }}>
            <span>Shipping</span>
            {order.shipping_fee === 0
              ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span>
              : <Money amount={order.shipping_fee} />}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', marginTop: '6px' }}>
            <span>Total</span>
            <Money amount={order.total} />
          </div>
        </div>
      </div>

      <Link
        to="/"
        style={{
          display: 'inline-block',
          background: '#073B4C',
          color: '#fff',
          padding: '10px 28px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Continue shopping
      </Link>
    </div>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import Money from '../components/Money'
import { imageUrl } from '../api'
import {
  type CartItem,
  updateQty,
  removeFromCart,
  calcSubtotal,
  calcShipping,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '../cart'

interface Props {
  cart: CartItem[]
  onCartChange: (cart: CartItem[]) => void
}

export default function Cart({ cart, onCartChange }: Props) {
  const navigate = useNavigate()
  const subtotal = calcSubtotal(cart)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (cart.length === 0) {
    return (
      <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', color: '#073B4C', marginBottom: '1rem' }}>Your cart is empty.</p>
        <Link to="/" style={{ color: '#118AB2' }}>← Continue shopping</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '760px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Cart</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {cart.map(item => (
          <div
            key={item.productId}
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '1rem',
              display: 'flex',
              gap: '1rem',
              alignItems: 'center',
            }}
          >
            <img
              src={imageUrl(item.photo)}
              alt={item.name}
              style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
              onError={e => { (e.target as HTMLImageElement).src = '/placeholder.svg' }}
            />

            <div style={{ flex: 1, minWidth: 0 }}>
              <Link
                to={`/products/${item.productId}`}
                style={{ fontWeight: 600, color: '#073B4C', textDecoration: 'none', fontSize: '0.95rem' }}
              >
                {item.name}
              </Link>
              <div style={{ fontSize: '0.85rem', color: '#555', marginTop: '2px' }}>
                <Money amount={item.price} /> each
              </div>
            </div>

            {/* Qty picker */}
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #CDD8DB', borderRadius: '8px', overflow: 'hidden' }}>
              <button
                onClick={() => onCartChange(updateQty(item.productId, item.quantity - 1))}
                style={btnStyle}
              >−</button>
              <span className="mono" style={{ padding: '0 12px', minWidth: '32px', textAlign: 'center', fontSize: '0.9rem' }}>
                {item.quantity}
              </span>
              <button
                onClick={() => onCartChange(updateQty(item.productId, item.quantity + 1))}
                disabled={item.quantity >= item.stock}
                style={{ ...btnStyle, opacity: item.quantity >= item.stock ? 0.4 : 1 }}
              >+</button>
            </div>

            {/* Line total */}
            <div style={{ minWidth: '100px', textAlign: 'right', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
              <Money amount={item.price * item.quantity} />
            </div>

            {/* Remove */}
            <button
              onClick={() => onCartChange(removeFromCart(item.productId))}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF476F', fontSize: '1.1rem', padding: '4px 8px' }}
              title="Remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          marginTop: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.6rem',
        }}
      >
        <Row label="Subtotal" value={<Money amount={subtotal} />} />
        <Row
          label={
            subtotal >= FREE_SHIPPING_THRESHOLD
              ? 'Shipping (free from 500.000 ₫)'
              : `Shipping (free from 500.000 ₫, need ${((FREE_SHIPPING_THRESHOLD - subtotal) / 1000).toLocaleString('vi-VN')}.000 ₫ more)`
          }
          value={shipping === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span> : <Money amount={SHIPPING_FEE} />}
        />
        <div style={{ borderTop: '1px solid #F0F4F5', paddingTop: '0.6rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem' }}>
          <span>Total</span>
          <span className="mono"><Money amount={total} /></span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', alignItems: 'center' }}>
        <Link to="/" style={{ color: '#118AB2', fontSize: '0.9rem' }}>← Continue shopping</Link>
        <button
          onClick={() => navigate('/checkout')}
          style={{
            background: '#073B4C',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 28px',
            fontFamily: 'Instrument Sans, sans-serif',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Đặt hàng →
        </button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#444' }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: '6px 12px',
  fontSize: '1rem',
  cursor: 'pointer',
  color: '#073B4C',
}

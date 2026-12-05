import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProduct, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'
import { addToCart, type CartItem } from '../cart'

const GRADE_MEANING: Record<string, string> = {
  A: 'Like new — almost no signs of use',
  B: 'Light wear — minor scratches only',
  C: 'Visible wear — noticeable scratches',
  Parts: 'For parts — not fully functional',
}

const BATTERY_CATEGORIES = new Set(['laptop', 'dien-thoai', 'may-tinh-bang'])

interface Props {
  onCartChange: (cart: CartItem[]) => void
}

export default function ProductDetail({ onCartChange }: Props) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then(p => { setProduct(p); setQty(1) })
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ padding: '2rem' }}>Loading…</div>
  if (error || !product) return <div style={{ padding: '2rem', color: '#EF476F' }}>{error ?? 'Not found'}</div>

  const soldOut = product.stock === 0
  const showBattery = BATTERY_CATEGORIES.has(product.category)

  function handleAdd() {
    const cart = addToCart(
      {
        productId: product!.id,
        name: product!.name,
        price: product!.price,
        stock: product!.stock,
        photo: product!.photo,
      },
      qty,
    )
    onCartChange(cart)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <Link to="/" style={{ color: '#118AB2', fontSize: '0.9rem', textDecoration: 'none' }}>
        ← Back
      </Link>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2.5rem',
          marginTop: '1.5rem',
          background: '#fff',
          borderRadius: '16px',
          padding: '2rem',
        }}
      >
        {/* Left — image */}
        <img
          src={imageUrl(product.photo)}
          alt={product.name}
          style={{ width: '100%', borderRadius: '10px', objectFit: 'cover', aspectRatio: '4/3' }}
          onError={e => { (e.target as HTMLImageElement).src = '/placeholder.svg' }}
        />

        {/* Right — info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h1 style={{ fontSize: '1.4rem', lineHeight: 1.3 }}>{product.name}</h1>

          <div style={{ fontSize: '1.6rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
            <Money amount={product.price} />
          </div>

          {/* Grade */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: '0.82rem', color: '#555' }}>
              {GRADE_MEANING[product.grade]}
            </span>
          </div>

          {/* Battery */}
          {showBattery && product.battery !== null && (
            <div>
              <div style={{ fontSize: '0.82rem', color: '#555', marginBottom: '4px' }}>Battery health</div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          {/* Stock */}
          <div style={{ fontSize: '0.9rem' }}>
            {soldOut ? (
              <span style={{ color: '#EF476F', fontWeight: 600 }}>Sold out</span>
            ) : (
              <span style={{ color: '#073B4C' }}>
                In stock: <span className="mono">{product.stock}</span>
              </span>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#444' }}>
              {product.description}
            </p>
          )}

          {/* Quantity picker + Add to cart */}
          {!soldOut && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #CDD8DB', borderRadius: '8px', overflow: 'hidden' }}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={qtyBtnStyle}
                >−</button>
                <span className="mono" style={{ padding: '0 14px', minWidth: '36px', textAlign: 'center' }}>{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  style={qtyBtnStyle}
                >+</button>
              </div>

              <button
                onClick={handleAdd}
                style={{
                  flex: 1,
                  padding: '10px 20px',
                  background: added ? '#06D6A0' : '#073B4C',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontFamily: 'Instrument Sans, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                {added ? '✓ Added' : 'Add to cart'}
              </button>

              <button
                onClick={() => { handleAdd(); navigate('/cart') }}
                style={{
                  padding: '10px 16px',
                  background: '#fff',
                  color: '#073B4C',
                  border: '1.5px solid #073B4C',
                  borderRadius: '8px',
                  fontFamily: 'Instrument Sans, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Buy now →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const qtyBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: '8px 14px',
  fontSize: '1.1rem',
  cursor: 'pointer',
  color: '#073B4C',
  fontFamily: 'Instrument Sans, sans-serif',
}

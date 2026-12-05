import { Link } from 'react-router-dom'

interface Props {
  cartCount?: number
}

export default function Header({ cartCount = 0 }: Props) {
  return (
    <header
      style={{
        background: '#073B4C',
        color: '#CDD8DB',
        padding: '0 2rem',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link
        to="/"
        style={{
          fontWeight: 700,
          fontSize: '1.1rem',
          color: '#06D6A0',
          textDecoration: 'none',
          letterSpacing: '-0.01em',
        }}
      >
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/cart" style={{ color: '#CDD8DB', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          🛒
          {cartCount > 0 && (
            <span
              style={{
                background: '#EF476F',
                color: '#fff',
                borderRadius: '999px',
                padding: '0 6px',
                fontSize: '0.75rem',
                fontWeight: 700,
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              {cartCount}
            </span>
          )}
        </Link>
        <Link to="/orders/lookup" style={{ color: '#CDD8DB', textDecoration: 'none', fontSize: '0.9rem' }}>
          Track order
        </Link>
        <Link to="/admin" style={{ color: '#CDD8DB', textDecoration: 'none', fontSize: '0.9rem' }}>
          Admin
        </Link>
      </nav>
    </header>
  )
}

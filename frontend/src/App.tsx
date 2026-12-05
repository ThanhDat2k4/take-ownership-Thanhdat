import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminOverview from './pages/AdminOverview'
import OrderLookup from './pages/OrderLookup'
import { getCart, cartCount, type CartItem } from './cart'

function AdminLayout() {
  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
      <nav style={{
        width: '180px', background: '#073B4C', color: '#CDD8DB',
        padding: '1.5rem 0', flexShrink: 0,
      }}>
        {[
          { to: '/admin', label: 'Overview', end: true },
          { to: '/admin/products', label: 'Products' },
          { to: '/admin/orders', label: 'Orders' },
        ].map(({ to, label, end }) => (
          <NavLink
            key={to} to={to} end={end}
            style={({ isActive }) => ({
              display: 'block', padding: '10px 20px', textDecoration: 'none',
              color: isActive ? '#06D6A0' : '#CDD8DB',
              fontWeight: isActive ? 700 : 400, fontSize: '0.9rem',
              background: isActive ? 'rgba(6,214,160,0.1)' : 'none',
            })}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div style={{ flex: 1, background: '#F0F4F5' }}>
        <Routes>
          <Route index element={<AdminOverview />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => getCart())

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'take-ownership-cart') setCart(getCart())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <BrowserRouter>
      <Header cartCount={cartCount(cart)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetail onCartChange={setCart} />} />
        <Route path="/cart" element={<Cart cart={cart} onCartChange={setCart} />} />
        <Route path="/checkout" element={<Checkout cart={cart} onCartChange={setCart} />} />
        <Route path="/confirmation/:orderCode" element={<Confirmation />} />
        <Route path="/orders/lookup" element={<OrderLookup />} />
        <Route path="/admin/*" element={<AdminLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

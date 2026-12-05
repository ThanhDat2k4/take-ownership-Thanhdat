import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import { getCart, cartCount, type CartItem } from './cart'

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => getCart())

  // Keep cart in sync when localStorage is changed in another tab
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'take-ownership-cart') setCart(getCart())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function handleCartChange(newCart: CartItem[]) {
    setCart(newCart)
  }

  return (
    <BrowserRouter>
      <Header cartCount={cartCount(cart)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetail onCartChange={handleCartChange} />} />
        <Route path="/cart" element={<Cart cart={cart} onCartChange={handleCartChange} />} />
        <Route path="/checkout" element={<Checkout cart={cart} onCartChange={handleCartChange} />} />
        <Route path="/confirmation/:orderCode" element={<Confirmation />} />
      </Routes>
    </BrowserRouter>
  )
}

/**
 * Cart state — stored in localStorage so it survives a browser refresh.
 * Key: take-ownership-cart
 */

export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  stock: number
  photo: string | null
}

const KEY = 'take-ownership-cart'

export function getCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function saveCart(items: CartItem[]): void {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export function addToCart(item: Omit<CartItem, 'quantity'>, qty: number): CartItem[] {
  const cart = getCart()
  const existing = cart.find(c => c.productId === item.productId)
  if (existing) {
    existing.quantity = Math.min(existing.quantity + qty, item.stock)
    existing.stock = item.stock
  } else {
    cart.push({ ...item, quantity: Math.min(qty, item.stock) })
  }
  saveCart(cart)
  return cart
}

export function updateQty(productId: string, qty: number): CartItem[] {
  const cart = getCart()
  const item = cart.find(c => c.productId === productId)
  if (item) {
    item.quantity = Math.max(1, Math.min(qty, item.stock))
  }
  saveCart(cart)
  return cart
}

export function removeFromCart(productId: string): CartItem[] {
  const cart = getCart().filter(c => c.productId !== productId)
  saveCart(cart)
  return cart
}

export function clearCart(): void {
  localStorage.removeItem(KEY)
}

export function cartCount(cart: CartItem[]): number {
  return cart.reduce((sum, c) => sum + c.quantity, 0)
}

/** Shipping rule: free from 500.000 ₫, otherwise 30.000 ₫ */
export const FREE_SHIPPING_THRESHOLD = 500_000
export const SHIPPING_FEE = 30_000

export function calcShipping(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}

export function calcSubtotal(cart: CartItem[]): number {
  return cart.reduce((sum, c) => sum + c.price * c.quantity, 0)
}

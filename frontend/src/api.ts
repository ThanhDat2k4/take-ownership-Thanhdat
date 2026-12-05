/**
 * All calls to the backend JSON API live here.
 * Base URL is relative so the Vite proxy handles /api -> :8000.
 */

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string | null
  photo: string | null
}

export interface ProductIn {
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string | null
  photo: string | null
}

export interface ListProductsParams {
  search?: string
  category?: string
  grade?: string
  sort?: string
}

export async function listProducts(params: ListProductsParams = {}): Promise<Product[]> {
  const q = new URLSearchParams()
  if (params.search) q.set('search', params.search)
  if (params.category) q.set('category', params.category)
  if (params.grade) q.set('grade', params.grade)
  if (params.sort) q.set('sort', params.sort)
  const res = await fetch(`/api/products${q.size ? '?' + q : ''}`)
  if (!res.ok) throw new Error('Failed to load products')
  return res.json()
}

export async function getProduct(id: string): Promise<Product> {
  const res = await fetch(`/api/products/${id}`)
  if (!res.ok) throw new Error('Product not found')
  return res.json()
}

export async function createProduct(data: ProductIn): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create product')
  return res.json()
}

export async function updateProduct(id: string, data: ProductIn): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update product')
  return res.json()
}

/** Format integer VND amount: 14900000 -> "14.900.000 ₫" */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + ' ₫'
}

/** Image URL — photo field is relative to seed/, served at /static/ */
export function imageUrl(photo: string | null): string {
  if (!photo) return '/placeholder.svg'
  return `/static/${photo}`
}

// ── Orders ────────────────────────────────────────────────────────────────────

export interface OrderLineIn {
  product_id: string
  quantity: number
}

export interface OrderIn {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  items: OrderLineIn[]
}

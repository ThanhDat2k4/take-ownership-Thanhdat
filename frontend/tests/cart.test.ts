/**
 * Unit tests for cart.ts — all pure logic, no DOM needed.
 * localStorage is provided by jsdom (vitest environment).
 */
import { describe, it, expect, beforeEach } from 'vitest'
import {
  getCart,
  addToCart,
  updateQty,
  removeFromCart,
  clearCart,
  cartCount,
  calcSubtotal,
  calcShipping,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '../src/cart'

const ITEM_A = { productId: 'p1', name: 'MacBook', price: 14_900_000, stock: 4, photo: null }
const ITEM_B = { productId: 'p2', name: 'iPhone', price: 5_000_000, stock: 2, photo: null }

beforeEach(() => {
  localStorage.clear()
})

// ── getCart ───────────────────────────────────────────────────────────────────

describe('getCart', () => {
  it('returns empty array when nothing stored', () => {
    expect(getCart()).toEqual([])
  })

  it('returns stored items', () => {
    addToCart(ITEM_A, 1)
    expect(getCart()).toHaveLength(1)
  })
})

// ── addToCart ─────────────────────────────────────────────────────────────────

describe('addToCart', () => {
  it('adds a new item', () => {
    const cart = addToCart(ITEM_A, 2)
    expect(cart).toHaveLength(1)
    expect(cart[0].quantity).toBe(2)
  })

  it('increments quantity for existing item', () => {
    addToCart(ITEM_A, 1)
    const cart = addToCart(ITEM_A, 2)
    expect(cart).toHaveLength(1)
    expect(cart[0].quantity).toBe(3)
  })

  it('caps quantity at stock', () => {
    const cart = addToCart(ITEM_A, 99)
    expect(cart[0].quantity).toBe(ITEM_A.stock)
  })

  it('caps incremented quantity at stock', () => {
    addToCart(ITEM_A, 3)
    const cart = addToCart(ITEM_A, 3) // total 6, stock 4
    expect(cart[0].quantity).toBe(4)
  })

  it('handles multiple different items', () => {
    addToCart(ITEM_A, 1)
    const cart = addToCart(ITEM_B, 1)
    expect(cart).toHaveLength(2)
  })
})

// ── updateQty ─────────────────────────────────────────────────────────────────

describe('updateQty', () => {
  it('updates quantity', () => {
    addToCart(ITEM_A, 1)
    const cart = updateQty('p1', 3)
    expect(cart[0].quantity).toBe(3)
  })

  it('clamps to minimum 1', () => {
    addToCart(ITEM_A, 2)
    const cart = updateQty('p1', 0)
    expect(cart[0].quantity).toBe(1)
  })

  it('clamps to stock maximum', () => {
    addToCart(ITEM_A, 1)
    const cart = updateQty('p1', 999)
    expect(cart[0].quantity).toBe(ITEM_A.stock)
  })

  it('no-ops for unknown productId', () => {
    addToCart(ITEM_A, 1)
    const cart = updateQty('unknown', 5)
    expect(cart[0].quantity).toBe(1)
  })
})

// ── removeFromCart ────────────────────────────────────────────────────────────

describe('removeFromCart', () => {
  it('removes the item', () => {
    addToCart(ITEM_A, 1)
    addToCart(ITEM_B, 1)
    const cart = removeFromCart('p1')
    expect(cart).toHaveLength(1)
    expect(cart[0].productId).toBe('p2')
  })

  it('no-ops for unknown id', () => {
    addToCart(ITEM_A, 1)
    expect(removeFromCart('unknown')).toHaveLength(1)
  })
})

// ── clearCart ─────────────────────────────────────────────────────────────────

describe('clearCart', () => {
  it('empties the cart', () => {
    addToCart(ITEM_A, 2)
    clearCart()
    expect(getCart()).toEqual([])
  })
})

// ── cartCount ─────────────────────────────────────────────────────────────────

describe('cartCount', () => {
  it('counts total units, not lines', () => {
    addToCart(ITEM_A, 3)
    addToCart(ITEM_B, 2)
    expect(cartCount(getCart())).toBe(5)
  })

  it('returns 0 for empty cart', () => {
    expect(cartCount([])).toBe(0)
  })
})

// ── calcSubtotal ──────────────────────────────────────────────────────────────

describe('calcSubtotal', () => {
  it('sums price × quantity', () => {
    addToCart(ITEM_A, 2) // 2 × 14_900_000 = 29_800_000
    addToCart(ITEM_B, 1) // 1 × 5_000_000  = 5_000_000
    expect(calcSubtotal(getCart())).toBe(34_800_000)
  })

  it('returns 0 for empty cart', () => {
    expect(calcSubtotal([])).toBe(0)
  })
})

// ── calcShipping ──────────────────────────────────────────────────────────────

describe('calcShipping', () => {
  it('charges 30.000 below threshold', () => {
    expect(calcShipping(0)).toBe(SHIPPING_FEE)
    expect(calcShipping(499_999)).toBe(SHIPPING_FEE)
  })

  it('free at threshold', () => {
    expect(calcShipping(FREE_SHIPPING_THRESHOLD)).toBe(0)
  })

  it('free above threshold', () => {
    expect(calcShipping(1_000_000)).toBe(0)
  })

  it('threshold is 500.000 VND', () => {
    expect(FREE_SHIPPING_THRESHOLD).toBe(500_000)
  })

  it('fee is 30.000 VND', () => {
    expect(SHIPPING_FEE).toBe(30_000)
  })
})

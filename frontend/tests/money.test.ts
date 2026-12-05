import { describe, it, expect } from 'vitest'
import { formatVND, imageUrl } from '../src/api'

describe('formatVND', () => {
  it('formats zero', () => {
    expect(formatVND(0)).toBe('0 ₫')
  })

  it('formats 190.000', () => {
    expect(formatVND(190_000)).toContain('190')
    expect(formatVND(190_000)).toContain('₫')
  })

  it('formats 14.900.000', () => {
    const result = formatVND(14_900_000)
    expect(result).toContain('14')
    expect(result).toContain('900')
    expect(result).toContain('₫')
  })

  it('always ends with ₫', () => {
    expect(formatVND(500_000).endsWith('₫')).toBe(true)
  })
})

describe('imageUrl', () => {
  it('returns /static/ path for a photo', () => {
    expect(imageUrl('images/test.jpg')).toBe('/static/images/test.jpg')
  })

  it('returns placeholder for null', () => {
    expect(imageUrl(null)).toBe('/placeholder.svg')
  })
})

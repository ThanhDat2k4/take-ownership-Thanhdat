/**
 * End-to-end test: place an order from home page to confirmation.
 * Starts its own backend + frontend via webServer in playwright.config.ts.
 * Uses a fresh test database (DB_PATH env set in config).
 */
import { test, expect } from '@playwright/test'

test('customer can place an order end to end', async ({ page }) => {
  // 1. Home page loads with products
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Take Ownership', { timeout: 10_000 })

  // Wait for at least one product card to appear
  const cards = page.locator('a[href^="/products/"]')
  await expect(cards.first()).toBeVisible({ timeout: 10_000 })

  // 2. Click first product
  await cards.first().click()
  await expect(page.locator('button', { hasText: 'Add to cart' })).toBeVisible({ timeout: 8_000 })

  // 3. Add to cart
  await page.click('button:has-text("Add to cart")')

  // Header cart count should show 1
  await expect(page.locator('header')).toContainText('1', { timeout: 5_000 })

  // 4. Go to cart
  await page.goto('/cart')
  await expect(page.locator('h1')).toContainText('Cart')
  await expect(page.locator('button:has-text("Đặt hàng")')).toBeVisible()

  // 5. Proceed to checkout
  await page.click('button:has-text("Đặt hàng")')
  await expect(page.locator('h1')).toContainText('Checkout', { timeout: 5_000 })

  // 6. Fill in customer form
  await page.fill('input[placeholder="Nguyễn Văn A"]', 'Trần Văn Test')
  await page.fill('input[placeholder="0901234567"]', '0901234567')
  await page.fill('input[type="email"]', 'test@example.com')
  await page.fill('textarea', '123 Đường Test, Quận 1, TP.HCM')

  // 7. Place order
  await page.click('button:has-text("Place order")')

  // 8. Confirmation page — order code visible
  await expect(page.locator('h1')).toContainText('Order placed', { timeout: 10_000 })
  await expect(page.locator('.mono')).toContainText('TO-')

  // 9. Cart should be empty after confirmation
  await page.goto('/cart')
  await expect(page.locator('body')).toContainText('empty', { timeout: 5_000 })
})

test('checkout shows errors for empty fields', async ({ page }) => {
  // Seed cart manually via localStorage
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem('take-ownership-cart', JSON.stringify([
      { productId: 'd09', name: 'Sạc USB-C 20 W', price: 190_000, quantity: 1, stock: 30, photo: null }
    ]))
  })

  await page.goto('/checkout')
  await expect(page.locator('h1')).toContainText('Checkout')

  // Submit empty form
  await page.click('button:has-text("Place order")')

  // Should show validation errors — not navigate away
  await expect(page.locator('text=required')).toBeVisible({ timeout: 3_000 })
  await expect(page.url()).toContain('/checkout')
})

test('invalid phone number shows error', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem('take-ownership-cart', JSON.stringify([
      { productId: 'd09', name: 'Sạc USB-C 20 W', price: 190_000, quantity: 1, stock: 30, photo: null }
    ]))
  })

  await page.goto('/checkout')
  await page.fill('input[placeholder="Nguyễn Văn A"]', 'Test User')
  await page.fill('input[placeholder="0901234567"]', '12345')   // invalid
  await page.fill('input[type="email"]', 'test@example.com')
  await page.fill('textarea', '123 Test St')

  await page.click('button:has-text("Place order")')
  await expect(page.locator('text=10 digits')).toBeVisible({ timeout: 3_000 })
})

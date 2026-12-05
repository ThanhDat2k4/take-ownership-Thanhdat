import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Money from '../components/Money'
import { type CartItem, calcSubtotal, calcShipping, clearCart } from '../cart'

interface Props {
  cart: CartItem[]
  onCartChange: (cart: CartItem[]) => void
}

interface FormState {
  name: string
  phone: string
  email: string
  address: string
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
  address?: string
}

const PHONE_RE = /^0\d{9}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {}
  if (!form.name.trim()) errors.name = 'Full name is required'
  if (!form.phone.trim()) errors.phone = 'Phone number is required'
  else if (!PHONE_RE.test(form.phone.trim())) errors.phone = 'Must be 10 digits starting with 0'
  if (!form.email.trim()) errors.email = 'Email is required'
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Invalid email address'
  if (!form.address.trim()) errors.address = 'Address is required'
  return errors
}

export default function Checkout({ cart, onCartChange }: Props) {
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const subtotal = calcSubtotal(cart)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (cart.length === 0) {
    return (
      <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <p>Your cart is empty.</p>
      </div>
    )
  }

  function set(field: keyof FormState, value: string) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: undefined }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setSubmitting(true)
    setServerError(null)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: form.name.trim(),
          customer_phone: form.phone.trim(),
          customer_email: form.email.trim(),
          customer_address: form.address.trim(),
          items: cart.map(c => ({ product_id: c.productId, quantity: c.quantity })),
        }),
      })
      if (!res.ok) {
        const body = await res.json()
        const msg = Array.isArray(body.detail) ? body.detail.join(', ') : (body.detail ?? 'Order failed')
        setServerError(msg)
        return
      }
      const order = await res.json()
      clearCart()
      onCartChange([])
      navigate(`/confirmation/${order.order_code}`)
    } catch {
      setServerError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: '560px', margin: '2rem auto', padding: '0 1.5rem' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>Checkout</h1>

      {/* Order summary */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Order summary</div>
        {cart.map(c => (
          <div key={c.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#444' }}>
            <span>{c.name} × {c.quantity}</span>
            <Money amount={c.price * c.quantity} />
          </div>
        ))}
        <div style={{ borderTop: '1px solid #F0F4F5', marginTop: '0.5rem', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
          <span>Shipping</span>
          {shipping === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span> : <Money amount={shipping} />}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem', marginTop: '4px' }}>
          <span>Total</span>
          <Money amount={total} />
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Field label="Full name" error={errors.name}>
          <input value={form.name} onChange={e => set('name', e.target.value)} style={inputStyle(!!errors.name)} placeholder="Nguyễn Văn A" />
        </Field>
        <Field label="Phone number" error={errors.phone}>
          <input value={form.phone} onChange={e => set('phone', e.target.value)} style={inputStyle(!!errors.phone)} placeholder="0901234567" inputMode="tel" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input value={form.email} onChange={e => set('email', e.target.value)} style={inputStyle(!!errors.email)} placeholder="email@example.com" type="email" />
        </Field>
        <Field label="Address" error={errors.address}>
          <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={3} style={{ ...inputStyle(!!errors.address), resize: 'vertical' }} placeholder="Số nhà, đường, quận/huyện, tỉnh/thành" />
        </Field>

        {serverError && (
          <div style={{ color: '#EF476F', background: '#fff0f3', borderRadius: '8px', padding: '0.75rem 1rem', fontSize: '0.9rem' }}>
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            marginTop: '0.5rem',
            padding: '12px',
            background: submitting ? '#CDD8DB' : '#073B4C',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontFamily: 'Instrument Sans, sans-serif',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#073B4C' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: '0.8rem', color: '#EF476F' }}>{error}</span>}
    </div>
  )
}

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    padding: '10px 12px',
    borderRadius: '8px',
    border: `1.5px solid ${hasError ? '#EF476F' : '#CDD8DB'}`,
    fontSize: '0.9rem',
    fontFamily: 'Instrument Sans, sans-serif',
    color: '#073B4C',
    background: '#fff',
    outline: 'none',
    width: '100%',
  }
}

import { useState, useEffect } from 'react'
import {
  adminListProducts, adminCreateProduct, adminUpdateProduct,
  adminDeleteProduct, adminListImages, imageUrl,
  type Product, type ProductIn,
} from '../api'
import GradeBadge from '../components/GradeBadge'
import Money from '../components/Money'

const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const GRADES = ['A', 'B', 'C', 'Parts']
const BATTERY_CATEGORIES = new Set(['laptop', 'dien-thoai', 'may-tinh-bang'])

const EMPTY_FORM: ProductIn = {
  name: '', category: 'laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: null, photo: null,
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product | null>(null)  // null = new
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ProductIn>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function load() {
    adminListProducts().then(setProducts).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    adminListImages().then(setImages)
  }, [])

  function openNew() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError(null)
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      name: p.name, category: p.category, grade: p.grade,
      battery: p.battery, price: p.price, stock: p.stock,
      description: p.description, photo: p.photo,
    })
    setError(null)
    setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload: ProductIn = {
        ...form,
        battery: BATTERY_CATEGORIES.has(form.category) ? form.battery : null,
      }
      if (editing) {
        await adminUpdateProduct(editing.id, payload)
      } else {
        await adminCreateProduct(payload)
      }
      setShowForm(false)
      load()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error saving product')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(p: Product) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    try {
      await adminDeleteProduct(p.id)
      load()
    } catch {
      alert('Failed to delete product')
    }
  }

  function set<K extends keyof ProductIn>(key: K, value: ProductIn[K]) {
    setForm(f => ({ ...f, [key]: value }))
  }

  return (
    <div style={{ padding: '1.5rem 2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h1 style={{ fontSize: '1.3rem' }}>Products</h1>
        <button onClick={openNew} style={primaryBtn}>+ Add product</button>
      </div>

      {loading && <p>Loading…</p>}

      <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: '#F0F4F5', textAlign: 'left' }}>
              {['Photo', 'Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', fontWeight: 600, color: '#073B4C' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} style={{ borderTop: i === 0 ? 'none' : '1px solid #F0F4F5' }}>
                <td style={{ padding: '8px 12px' }}>
                  <img src={imageUrl(p.photo)} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                </td>
                <td style={{ padding: '8px 12px', fontWeight: 500 }}>{p.name}</td>
                <td style={{ padding: '8px 12px', color: '#555' }}>{p.category}</td>
                <td style={{ padding: '8px 12px' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '8px 12px' }} className="mono">
                  {p.battery !== null ? `${p.battery}%` : '—'}
                </td>
                <td style={{ padding: '8px 12px' }}><Money amount={p.price} /></td>
                <td style={{ padding: '8px 12px' }} className="mono">{p.stock}</td>
                <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                  <button onClick={() => openEdit(p)} style={ghostBtn}>Edit</button>
                  <button onClick={() => handleDelete(p)} style={{ ...ghostBtn, color: '#EF476F', marginLeft: 6 }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal form */}
      {showForm && (
        <div style={overlay} onClick={() => setShowForm(false)}>
          <div style={modal} onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>
              {editing ? `Edit: ${editing.name}` : 'Add product'}
            </h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <FormRow label="Name">
                <input required value={form.name} onChange={e => set('name', e.target.value)} style={inp} />
              </FormRow>
              <FormRow label="Category">
                <select value={form.category} onChange={e => set('category', e.target.value)} style={inp}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </FormRow>
              <FormRow label="Grade">
                <select value={form.grade} onChange={e => set('grade', e.target.value)} style={inp}>
                  {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </FormRow>
              {BATTERY_CATEGORIES.has(form.category) && (
                <FormRow label="Battery %">
                  <input type="number" min={0} max={100} value={form.battery ?? ''}
                    onChange={e => set('battery', e.target.value === '' ? null : Number(e.target.value))}
                    style={inp} placeholder="0–100" />
                </FormRow>
              )}
              <FormRow label="Price (VND)">
                <input required type="number" min={0} value={form.price}
                  onChange={e => set('price', Number(e.target.value))} style={inp} />
              </FormRow>
              <FormRow label="Stock">
                <input required type="number" min={0} value={form.stock}
                  onChange={e => set('stock', Number(e.target.value))} style={inp} />
              </FormRow>
              <FormRow label="Description">
                <textarea rows={3} value={form.description ?? ''}
                  onChange={e => set('description', e.target.value || null)}
                  style={{ ...inp, resize: 'vertical' }} />
              </FormRow>
              <FormRow label="Photo">
                <select value={form.photo ?? ''} onChange={e => set('photo', e.target.value || null)} style={inp}>
                  <option value="">— No photo —</option>
                  {images.map(img => (
                    <option key={img} value={img}>{img.replace('images/', '')}</option>
                  ))}
                </select>
              </FormRow>
              {error && <p style={{ color: '#EF476F', fontSize: '0.85rem' }}>{error}</p>}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowForm(false)} style={ghostBtn}>Cancel</button>
                <button type="submit" disabled={saving} style={primaryBtn}>
                  {saving ? 'Saving…' : editing ? 'Save changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', alignItems: 'center', gap: '0.5rem' }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#073B4C' }}>{label}</label>
      {children}
    </div>
  )
}

const inp: React.CSSProperties = {
  padding: '7px 10px', borderRadius: '7px',
  border: '1.5px solid #CDD8DB', fontSize: '0.88rem',
  fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C', background: '#fff', width: '100%',
}
const primaryBtn: React.CSSProperties = {
  padding: '8px 16px', background: '#073B4C', color: '#fff',
  border: 'none', borderRadius: '8px', cursor: 'pointer',
  fontFamily: 'Instrument Sans, sans-serif', fontWeight: 600, fontSize: '0.88rem',
}
const ghostBtn: React.CSSProperties = {
  padding: '6px 12px', background: 'none', color: '#073B4C',
  border: '1.5px solid #CDD8DB', borderRadius: '7px', cursor: 'pointer',
  fontFamily: 'Instrument Sans, sans-serif', fontSize: '0.85rem',
}
const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
}
const modal: React.CSSProperties = {
  background: '#fff', borderRadius: '14px', padding: '1.5rem',
  width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto',
}

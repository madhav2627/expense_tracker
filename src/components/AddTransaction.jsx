import { useState } from 'react'
import { useExpenses, CATEGORIES } from '../context/ExpenseContext'

export default function AddTransaction({ onClose, editData }) {
  const { addExpense, updateExpense } = useExpenses()

  const [form, setForm] = useState({
    description: editData?.description || '',
    amount: editData?.amount || '',
    category: editData?.category || 'food',
    date: editData?.date || new Date().toISOString().split('T')[0],
    note: editData?.note || '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: null }))
  }

  const validate = () => {
    const e = {}
    if (!form.description.trim()) e.description = 'Description is required'
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) e.amount = 'Enter a valid amount'
    if (!form.date) e.date = 'Date is required'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    await new Promise(r => setTimeout(r, 300))
    const data = { ...form, amount: parseFloat(form.amount) }
    if (editData) updateExpense(editData.id, data)
    else addExpense(data)
    onClose()
  }

  const selectedCat = CATEGORIES.find(c => c.id === form.category)

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box card" style={{ width: '100%', maxWidth: 500, padding: 32 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 2 }}>
              {editData ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text3)' }}>
              {editData ? 'Update the transaction details' : 'Record a new expense'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 34, height: 34, borderRadius: 9,
              background: 'var(--surface)', border: '1px solid var(--border2)',
              color: 'var(--text2)', cursor: 'pointer', fontSize: 18, lineHeight: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Description */}
          <div>
            <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 7, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Description
            </label>
            <input
              className="input-base"
              style={errors.description ? { borderColor: 'var(--red)' } : {}}
              placeholder="e.g. Grocery Store"
              value={form.description}
              onChange={e => set('description', e.target.value)}
              autoFocus
            />
            {errors.description && (
              <span style={{ fontSize: 12, color: 'var(--red)', marginTop: 4, display: 'block' }}>
                ⚠ {errors.description}
              </span>
            )}
          </div>

          {/* Amount + Date */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 7, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Amount
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--text3)', fontSize: 14, fontWeight: 600,
                }}>$</span>
                <input
                  className="input-base"
                  type="number"
                  style={{ paddingLeft: 28, ...(errors.amount ? { borderColor: 'var(--red)' } : {}) }}
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => set('amount', e.target.value)}
                  min="0" step="0.01"
                />
              </div>
              {errors.amount && (
                <span style={{ fontSize: 12, color: 'var(--red)', marginTop: 4, display: 'block' }}>
                  ⚠ {errors.amount}
                </span>
              )}
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 7, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Date
              </label>
              <input
                className="input-base"
                type="date"
                style={errors.date ? { borderColor: 'var(--red)' } : {}}
                value={form.date}
                onChange={e => set('date', e.target.value)}
              />
            </div>
          </div>

          {/* Category grid */}
          <div>
            <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Category
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {CATEGORIES.map(cat => {
                const active = form.category === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => set('category', cat.id)}
                    style={{
                      background: active ? cat.color + '20' : 'var(--surface)',
                      border: `1.5px solid ${active ? cat.color : 'var(--border2)'}`,
                      borderRadius: 12, padding: '10px 6px', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                      transition: 'all 0.15s',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{cat.icon}</span>
                    <span style={{
                      fontSize: 9.5, color: active ? cat.color : 'var(--text3)',
                      fontWeight: 700, letterSpacing: '0.03em',
                      textTransform: 'uppercase', lineHeight: 1.2, textAlign: 'center',
                    }}>
                      {cat.label.split(' ')[0]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Note */}
          <div>
            <label style={{ fontSize: 12, color: 'var(--text3)', display: 'block', marginBottom: 7, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Note <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
            </label>
            <textarea
              className="input-base"
              style={{ resize: 'vertical', minHeight: 64 }}
              placeholder="Add a note..."
              value={form.note}
              onChange={e => set('note', e.target.value)}
            />
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              style={{ flex: 2, opacity: saving ? 0.7 : 1 }}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? 'Saving...' : editData ? 'Save Changes' : '+ Add Transaction'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

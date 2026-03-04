import { useState } from 'react'
import { useExpenses, CATEGORIES } from '../context/ExpenseContext'
import AddTransaction from './AddTransaction'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

// Delete modal rendered at top level via portal pattern (passed as prop)
export function DeleteModal({ item, onConfirm, onCancel }) {
  if (!item) return null
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box card" style={{ maxWidth: 380, width: '100%', padding: 28 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14, background: 'var(--redbg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, marginBottom: 16,
        }}>🗑️</div>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete transaction?</h3>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 6 }}>
          <strong style={{ color: 'var(--text)' }}>{item.description}</strong>
        </p>
        <p style={{ color: 'var(--text3)', fontSize: 13, marginBottom: 24 }}>
          {fmt(item.amount)} · {item.date}
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-danger" style={{ flex: 1 }} onClick={() => onConfirm(item.id)}>Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function TransactionList({ maxRows }) {
  const { expenses, deleteExpense } = useExpenses()
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [editItem, setEditItem] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const getCat = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[7]

  const handleConfirmDelete = (id) => {
    deleteExpense(id)
    setDeleteItem(null)
  }

  let filtered = expenses
    .filter(e => {
      const matchSearch = e.description.toLowerCase().includes(search.toLowerCase())
      const matchCat = filterCat === 'all' || e.category === filterCat
      return matchSearch && matchCat
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'amount') return b.amount - a.amount
      if (sortBy === 'name') return a.description.localeCompare(b.description)
      return 0
    })

  if (maxRows) filtered = filtered.slice(0, maxRows)

  return (
    <>
      {/* Modals rendered outside the list DOM */}
      {editItem && <AddTransaction onClose={() => setEditItem(null)} editData={editItem} />}
      <DeleteModal item={deleteItem} onConfirm={handleConfirmDelete} onCancel={() => setDeleteItem(null)} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Controls — hidden if maxRows (dashboard preview mode) */}
        {!maxRows && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 200px', position: 'relative' }}>
              <span style={{
                position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--text3)', fontSize: 15, pointerEvents: 'none',
              }}>⌕</span>
              <input
                className="input-base"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search transactions..."
                style={{ paddingLeft: 36 }}
              />
            </div>
            <select
              className="input-base"
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
              style={{ width: 'auto', flex: '0 0 auto' }}
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
            </select>
            <select
              className="input-base"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{ width: 'auto', flex: '0 0 auto' }}
            >
              <option value="date">Newest first</option>
              <option value="amount">Highest amount</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        )}

        {/* Count row */}
        {!maxRows && (
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </div>
        )}

        {/* Empty state */}
        {filtered.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '52px 24px',
            background: 'var(--card)', border: '1px dashed var(--border2)',
            borderRadius: 16, color: 'var(--text3)',
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>No transactions found</div>
            <div style={{ fontSize: 13 }}>Try adjusting your filters</div>
          </div>
        )}

        {/* List */}
        {filtered.map((expense, i) => {
          const cat = getCat(expense.category)
          return (
            <div key={expense.id} className="tx-row" style={{ animationDelay: `${i * 0.025}s` }}>
              {/* Category icon */}
              <div
                className="icon-pill"
                style={{ background: cat.color + '18' }}
              >
                {cat.icon}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: 'var(--text)' }}>
                  {expense.description}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="tag" style={{
                    background: cat.color + '18',
                    color: cat.color,
                    border: `1px solid ${cat.color}33`,
                  }}>
                    {cat.label}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>{expense.date}</span>
                  {expense.note && (
                    <span style={{ fontSize: 12, color: 'var(--text3)', fontStyle: 'italic' }}>
                      · {expense.note}
                    </span>
                  )}
                </div>
              </div>

              {/* Amount */}
              <div style={{
                fontSize: 15, fontWeight: 700,
                fontFamily: "'JetBrains Mono', monospace",
                color: 'var(--text)', flexShrink: 0,
                marginRight: 4,
              }}>
                {fmt(expense.amount)}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                <button
                  className="action-btn"
                  title="Edit"
                  onClick={() => setEditItem(expense)}
                >✏️</button>
                <button
                  className="action-btn del"
                  title="Delete"
                  onClick={() => setDeleteItem(expense)}
                >🗑</button>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

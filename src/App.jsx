import { useState } from 'react'
import { ExpenseProvider, useExpenses, CATEGORIES } from './context/ExpenseContext'
import BalanceCards from './components/BalanceCards'
import TransactionList from './components/TransactionList'
import Charts from './components/Charts'
import AddTransaction from './components/AddTransaction'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

// ── Budget Manager ───────────────────────────────────────────────────────────
function BudgetManager({ onClose }) {
  const { budgets, updateBudget, byCategory } = useExpenses()
  const [local, setLocal] = useState({ ...budgets })

  const save = () => {
    Object.entries(local).forEach(([k, v]) => updateBudget(k, parseFloat(v) || 0))
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box card" style={{ width: '100%', maxWidth: 460, padding: 32, maxHeight: '90vh', overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Monthly Budgets</h2>
            <p style={{ fontSize: 13, color: 'var(--text3)' }}>Set spending limits per category</p>
          </div>
          <button onClick={onClose} style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'var(--surface)', border: '1px solid var(--border2)',
            color: 'var(--text2)', cursor: 'pointer', fontSize: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {CATEGORIES.map(cat => {
            const spent = byCategory.find(c => c.id === cat.id)?.total || 0
            const budget = local[cat.id] || 0
            const over = spent > budget && budget > 0
            return (
              <div key={cat.id} style={{
                background: 'var(--surface)', border: `1px solid ${over ? 'var(--red)33' : 'var(--border)'}`,
                borderRadius: 12, padding: '12px 14px',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <span style={{ fontSize: 20, width: 28, flexShrink: 0 }}>{cat.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{cat.label}</div>
                  <div style={{ fontSize: 11, color: over ? 'var(--red)' : 'var(--text3)' }}>
                    Spent: {fmt(spent)}{over ? ' ⚠ Over budget' : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                  <span style={{ color: 'var(--text3)', fontSize: 13 }}>$</span>
                  <input
                    type="number"
                    value={local[cat.id] || ''}
                    onChange={e => setLocal(p => ({ ...p, [cat.id]: e.target.value }))}
                    style={{
                      width: 84,
                      background: 'var(--card)',
                      border: `1.5px solid ${over ? 'var(--red)55' : 'var(--border2)'}`,
                      borderRadius: 8, padding: '7px 10px',
                      color: 'var(--text)', fontSize: 14, outline: 'none',
                      textAlign: 'right', fontFamily: "'JetBrains Mono', monospace",
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{ flex: 2 }} onClick={save}>Save Budgets</button>
        </div>
      </div>
    </div>
  )
}

// ── Category Breakdown ───────────────────────────────────────────────────────
function CategoryBreakdown() {
  const { byCategory } = useExpenses()
  const sorted = [...byCategory].filter(c => c.total > 0).sort((a, b) => b.total - a.total)

  return (
    <div className="card fu2" style={{ padding: 28 }}>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Category Breakdown</h3>
      <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 22 }}>This month's spending by category</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {sorted.length === 0 && (
          <div style={{ color: 'var(--text3)', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
            No spending this month yet.
          </div>
        )}
        {sorted.map(cat => {
          const pct = cat.budget > 0 ? Math.min((cat.total / cat.budget) * 100, 100) : 0
          const over = cat.total > cat.budget && cat.budget > 0
          return (
            <div key={cat.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 7 }}>
                <span style={{ fontSize: 17 }}>{cat.icon}</span>
                <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: 'var(--text2)' }}>{cat.label}</span>
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 13, fontWeight: 600,
                  color: over ? 'var(--red)' : 'var(--text)',
                }}>{fmt(cat.total)}</span>
                {cat.budget > 0 && (
                  <span style={{ fontSize: 11, color: 'var(--text3)', minWidth: 54, textAlign: 'right' }}>
                    / {fmt(cat.budget)}
                  </span>
                )}
              </div>
              {cat.budget > 0 && (
                <div style={{ height: 4, background: 'var(--border2)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: over ? 'var(--red)' : cat.color,
                    borderRadius: 99,
                    transition: 'width 0.7s cubic-bezier(.22,.68,0,1.2)',
                  }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Dashboard ───────────────────────────────────────────────────────────
function Dashboard() {
  const [showAdd, setShowAdd]       = useState(false)
  const [showBudget, setShowBudget] = useState(false)
  const [view, setView]             = useState('dashboard')
  const { expenses }                = useExpenses()

  const NAV = [
    { id: 'dashboard',    label: 'Dashboard',     icon: '⊞' },
    { id: 'transactions', label: 'Transactions',   icon: '↕' },
    { id: 'analytics',    label: 'Analytics',      icon: '◌' },
  ]

  const exportCSV = () => {
    const rows = [
      ['Date','Description','Category','Amount','Note'],
      ...expenses.map(e => [
        e.date, e.description,
        CATEGORIES.find(c => c.id === e.category)?.label || e.category,
        e.amount, e.note || '',
      ]),
    ]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'expenses.csv',
    })
    a.click()
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Modals — rendered at top level so never inside a scrolling list */}
      {showAdd    && <AddTransaction onClose={() => setShowAdd(false)} />}
      {showBudget && <BudgetManager  onClose={() => setShowBudget(false)} />}

      {/* ── Sidebar + content layout ── */}
      <div style={{ display: 'flex', minHeight: '100vh' }}>

        {/* Sidebar */}
        <aside style={{
          width: 220, flexShrink: 0,
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          padding: '24px 14px',
          position: 'sticky', top: 0, height: '100vh',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36, paddingLeft: 8 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 17, flexShrink: 0,
            }}>💸</div>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.03em' }}>Expendr</span>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
            {NAV.map(item => (
              <button
                key={item.id}
                className={`nav-tab ${view === item.id ? 'active' : ''}`}
                onClick={() => setView(item.id)}
                style={{ justifyContent: 'flex-start', width: '100%', textAlign: 'left' }}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </button>
            ))}

            <div style={{ height: 1, background: 'var(--border)', margin: '12px 8px' }} />

            <button className="nav-tab" onClick={() => setShowBudget(true)} style={{ justifyContent: 'flex-start', width: '100%' }}>
              <span style={{ fontSize: 16 }}>⚙</span> Budgets
            </button>
            <button className="nav-tab" onClick={exportCSV} style={{ justifyContent: 'flex-start', width: '100%' }}>
              <span style={{ fontSize: 16 }}>⬇</span> Export CSV
            </button>
          </nav>

          {/* Add button */}
          <button
            className="btn-primary"
            style={{ width: '100%', padding: '11px', fontSize: 14 }}
            onClick={() => setShowAdd(true)}
          >
            + Add Transaction
          </button>
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', minWidth: 0 }}>

          {/* ── Dashboard view ── */}
          {view === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              <div className="fu1">
                <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 3 }}>Dashboard</h1>
                <p style={{ color: 'var(--text3)', fontSize: 14 }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <BalanceCards />
              <Charts />
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h2 className="fu4" style={{ fontSize: 16, fontWeight: 700 }}>Recent Transactions</h2>
                  <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => setView('transactions')}>
                    View all →
                  </button>
                </div>
                <TransactionList maxRows={5} />
              </div>
            </div>
          )}

          {/* ── Transactions view ── */}
          {view === 'transactions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="fu1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 3 }}>Transactions</h1>
                  <p style={{ color: 'var(--text3)', fontSize: 14 }}>All your spending records</p>
                </div>
                <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add Transaction</button>
              </div>
              <TransactionList />
            </div>
          )}

          {/* ── Analytics view ── */}
          {view === 'analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="fu1">
                <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 3 }}>Analytics</h1>
                <p style={{ color: 'var(--text3)', fontSize: 14 }}>Insights into your spending patterns</p>
              </div>
              <Charts />
              <CategoryBreakdown />
            </div>
          )}

        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ExpenseProvider>
      <Dashboard />
    </ExpenseProvider>
  )
}

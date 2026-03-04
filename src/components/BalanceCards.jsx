import { useExpenses } from '../context/ExpenseContext'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function StatCard({ label, value, sub, valueColor, accent, delay, extra }) {
  return (
    <div className="stat-card fu1" style={{
      animationDelay: delay,
      borderColor: accent ? accent + '30' : 'var(--border)',
      position: 'relative', overflow: 'hidden',
    }}>
      {accent && (
        <div style={{
          position: 'absolute', top: -30, right: -30,
          width: 100, height: 100, borderRadius: '50%',
          background: accent + '08',
          pointerEvents: 'none',
        }} />
      )}
      <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: valueColor || 'var(--text)', marginBottom: 10 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 13, color: 'var(--text3)' }}>{sub}</div>
      )}
      {extra}
    </div>
  )
}

export default function BalanceCards() {
  const { totalMonth, totalAll, byCategory, budgets } = useExpenses()

  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0)
  const overCats = byCategory.filter(c => c.total > c.budget && c.budget > 0).length
  const pct = totalBudget > 0 ? Math.min((totalMonth / totalBudget) * 100, 100) : 0
  const avgDaily = totalMonth / new Date().getDate()

  const ProgressBar = ({ value, color }) => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Budget used</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: value > 90 ? 'var(--red)' : 'var(--green)' }}>
          {value.toFixed(0)}%
        </span>
      </div>
      <div style={{ height: 5, background: 'var(--border2)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${value}%`,
          background: value > 90 ? 'var(--red)' : value > 75 ? 'var(--gold)' : 'var(--green)',
          borderRadius: 99,
          transition: 'width 0.8s cubic-bezier(.22,.68,0,1.2)',
        }} />
      </div>
    </div>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
      <StatCard
        label="This Month"
        value={fmt(totalMonth)}
        valueColor="var(--accent2)"
        accent="var(--accent)"
        delay="0s"
        extra={<ProgressBar value={pct} />}
      />
      <StatCard
        label="All Time"
        value={fmt(totalAll)}
        sub="Total tracked"
        delay="0.06s"
      />
      <StatCard
        label="Budget Status"
        value={overCats === 0 ? 'On Track' : `${overCats} Over`}
        valueColor={overCats === 0 ? 'var(--green)' : 'var(--red)'}
        accent={overCats === 0 ? 'var(--green)' : 'var(--red)'}
        sub={overCats === 0 ? 'All categories within budget' : `${overCats} categor${overCats > 1 ? 'ies' : 'y'} exceeded`}
        delay="0.12s"
      />
      <StatCard
        label="Daily Average"
        value={fmt(avgDaily)}
        sub={`Per day · ${new Date().toLocaleString('en-US', { month: 'long' })}`}
        delay="0.18s"
      />
    </div>
  )
}

import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useExpenses, CATEGORIES } from '../context/ExpenseContext'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--card2)', border: '1px solid var(--border2)',
      borderRadius: 10, padding: '10px 14px',
      boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
    }}>
      {label && <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, fontWeight: 600 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{
          fontWeight: 700, fontSize: 15,
          color: p.color && p.color !== '#ffffff' ? p.color : 'var(--accent2)',
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {p.name && p.name !== 'total' && <span style={{ fontFamily: 'inherit', fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 1 }}>{p.name}</span>}
          {fmt(p.value)}
        </div>
      ))}
    </div>
  )
}

const TABS = [
  { id: 'trend',      label: '📈 Trend' },
  { id: 'categories', label: '🥧 Categories' },
  { id: 'budget',     label: '🎯 Budget' },
]

export default function Charts() {
  const { monthlyTrend, byCategory } = useExpenses()
  const [tab, setTab] = useState('trend')

  const pieData = byCategory.filter(c => c.total > 0)
  const budgetData = byCategory.map(c => ({
    name: c.icon + ' ' + c.label.split(' ')[0],
    Budget: c.budget,
    Actual: Math.round(c.total),
    over: c.total > c.budget,
  }))

  return (
    <div className="card fu3" style={{ padding: 28 }}>
      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 28,
        background: 'var(--surface)', borderRadius: 12, padding: 4,
        width: 'fit-content',
      }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: tab === t.id ? 'var(--card2)' : 'transparent',
              color: tab === t.id ? 'var(--text)' : 'var(--text3)',
              border: tab === t.id ? '1px solid var(--border2)' : '1px solid transparent',
              borderRadius: 9, padding: '7px 16px',
              fontFamily: 'inherit', fontWeight: 600, fontSize: 13, cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >{t.label}</button>
        ))}
      </div>

      {/* Trend */}
      {tab === 'trend' && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>6-Month Spending</h3>
            <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>Your spending over the last 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={monthlyTrend} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6c63ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke="#1e213088" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#5c6280', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5c6280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => '$' + (v / 1000).toFixed(1) + 'k'} width={50} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone" dataKey="total" name="Spending"
                stroke="#6c63ff" strokeWidth={2.5}
                fill="url(#areaGrad)"
                dot={{ fill: '#6c63ff', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#8b85ff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Categories */}
      {tab === 'categories' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>This Month</h3>
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie
                  data={pieData} cx="50%" cy="50%"
                  innerRadius={52} outerRadius={88}
                  dataKey="total" nameKey="label" paddingAngle={2}
                  strokeWidth={0}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} opacity={0.9} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [fmt(val), '']}
                  contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border2)', borderRadius: 10 }}
                  itemStyle={{ color: 'var(--text)' }}
                  labelStyle={{ display: 'none' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {[...pieData].sort((a, b) => b.total - a.total).slice(0, 7).map(cat => (
              <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                <span style={{ fontSize: 13, flex: 1, color: 'var(--text2)' }}>{cat.label}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>
                  {fmt(cat.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budget */}
      {tab === 'budget' && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Budget vs Actual</h3>
            <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 2 }}>This month's spending against your budget</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={budgetData} barGap={3} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 6" stroke="#1e213088" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#5c6280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5c6280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => '$' + v} width={48} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="Budget" fill="#1e2130" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Actual" radius={[4, 4, 0, 0]}>
                {budgetData.map((entry, i) => (
                  <Cell key={i} fill={entry.over ? '#f2504b' : '#3dd68c'} opacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 20, marginTop: 14, justifyContent: 'center' }}>
            {[['#1e2130','Budget'],['#3dd68c','Under budget'],['#f2504b','Over budget']].map(([color, label]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text3)' }}>
                <div style={{ width: 10, height: 10, background: color, borderRadius: 3 }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

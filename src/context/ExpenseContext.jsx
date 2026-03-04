import { createContext, useContext, useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const ExpenseContext = createContext()

export const CATEGORIES = [
  { id: 'food',      label: 'Food & Dining',  icon: '🍜', color: '#f97316' },
  { id: 'transport', label: 'Transport',       icon: '🚗', color: '#3b82f6' },
  { id: 'housing',   label: 'Housing',         icon: '🏠', color: '#a855f7' },
  { id: 'health',    label: 'Health',          icon: '💊', color: '#10b981' },
  { id: 'entertain', label: 'Entertainment',  icon: '🎮', color: '#ec4899' },
  { id: 'shopping',  label: 'Shopping',        icon: '🛍️', color: '#f59e0b' },
  { id: 'utilities', label: 'Utilities',       icon: '⚡', color: '#06b6d4' },
  { id: 'other',     label: 'Other',           icon: '📦', color: '#8b8b9e' },
]

function seedData() {
  const now = new Date()
  const templates = [
    ['food','Sushi Restaurant',68],['food','Grocery Store',112],['food','Coffee Shop',14],
    ['transport','Uber Ride',23],['transport','Gas Station',55],['transport','Parking',18],
    ['housing','Rent',1400],['housing','Internet Bill',60],
    ['health','Pharmacy',38],['health','Gym Membership',45],
    ['entertain','Netflix',15],['entertain','Movie Tickets',32],['entertain','Concert',80],
    ['shopping','New Shoes',90],['shopping','Amazon Order',47],
    ['utilities','Electric Bill',84],['utilities','Water Bill',35],
    ['other','Donation',25],['other','Miscellaneous',40],
  ]
  return Array.from({ length: 35 }, () => {
    const [cat, desc, base] = templates[Math.floor(Math.random() * templates.length)]
    const d = new Date(now)
    d.setDate(d.getDate() - Math.floor(Math.random() * 90))
    return {
      id: uuidv4(),
      category: cat,
      description: desc,
      amount: Math.round(base * (0.7 + Math.random() * 0.6) * 100) / 100,
      date: d.toISOString().split('T')[0],
      note: '',
    }
  })
}

export function ExpenseProvider({ children }) {
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('pet_expenses')
      return saved ? JSON.parse(saved) : seedData()
    } catch { return seedData() }
  })

  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem('pet_budgets')
      return saved ? JSON.parse(saved) : {
        food: 400, transport: 200, housing: 1600,
        health: 150, entertain: 200, shopping: 300,
        utilities: 200, other: 100,
      }
    } catch {
      return {
        food: 400, transport: 200, housing: 1600,
        health: 150, entertain: 200, shopping: 300,
        utilities: 200, other: 100,
      }
    }
  })

  useEffect(() => {
    localStorage.setItem('pet_expenses', JSON.stringify(expenses))
  }, [expenses])

  useEffect(() => {
    localStorage.setItem('pet_budgets', JSON.stringify(budgets))
  }, [budgets])

  const addExpense = (data) => {
    setExpenses(prev => [{ id: uuidv4(), ...data }, ...prev])
  }

  const updateExpense = (id, data) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...data } : e))
  }

  const deleteExpense = (id) => {
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  const updateBudget = (cat, val) => {
    setBudgets(prev => ({ ...prev, [cat]: val }))
  }

  // Derived stats
  const now = new Date()
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  const totalMonth = thisMonth.reduce((s, e) => s + e.amount, 0)
  const totalAll   = expenses.reduce((s, e) => s + e.amount, 0)

  const byCategory = CATEGORIES.map(cat => ({
    ...cat,
    total: thisMonth.filter(e => e.category === cat.id).reduce((s, e) => s + e.amount, 0),
    budget: budgets[cat.id] || 0,
  }))

  const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - (5 - i))
    const m = d.getMonth(), y = d.getFullYear()
    const total = expenses
      .filter(e => { const ed = new Date(e.date); return ed.getMonth() === m && ed.getFullYear() === y })
      .reduce((s, e) => s + e.amount, 0)
    return {
      month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m],
      total: Math.round(total),
    }
  })

  return (
    <ExpenseContext.Provider value={{
      expenses, addExpense, updateExpense, deleteExpense,
      budgets, updateBudget,
      totalMonth, totalAll, byCategory, monthlyTrend,
      thisMonth,
    }}>
      {children}
    </ExpenseContext.Provider>
  )
}

export function useExpenses() {
  return useContext(ExpenseContext)
}

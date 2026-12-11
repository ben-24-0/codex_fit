import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { Badge, PageIntro } from '../components'
import { tasks } from '../data'
import type { Category } from '../types'

type HistoryEntry = { date: string; taskId: string; category: Category; result: string; xp: number }
const keyOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const shiftDate = (date: Date, delta: number) => { const result = new Date(date); result.setDate(result.getDate() + delta); return result }

function makeHistory(today: Date): HistoryEntry[] {
  const samples: [number, string, string, number][] = [
    [0, 'mobility', 'Self-reported · Logged', 25], [-1, 'memory', 'App-verified · Demo result', 40], [-2, 'walk', 'Self-reported · Logged', 30], [-2, 'logic', 'App-verified · Demo result', 35], [-3, 'vocabulary', 'App-verified · Demo result', 30], [-4, 'plank', 'Sensor-verified · Demo result', 40], [-5, 'reading', 'App-verified · Demo result', 35], [-6, 'stretch', 'Self-reported · Logged', 20], [-7, 'squats', 'Sensor-verified · Demo result', 45], [-8, 'focus', 'Self-reported · Logged', 25], [-9, 'chess', 'App-verified · Demo result', 45], [-10, 'walk', 'Self-reported · Logged', 30],
  ]
  return samples.map(([offset, taskId, result, xp]) => ({ date: keyOf(shiftDate(today, offset)), taskId, category: tasks.find((task) => task.id === taskId)?.category ?? 'Physical', result, xp }))
}

export function CalendarPage() {
  const today = useMemo(() => new Date(), [])
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(today)
  const [view, setView] = useState<'Monthly' | 'Weekly'>('Monthly')
  const [filter, setFilter] = useState('All')
  const history = useMemo(() => makeHistory(today), [today])
  const selectedKey = keyOf(selected)
  const selectedEntries = history.filter((entry) => entry.date === selectedKey && (filter === 'All' || (filter === 'Verified' ? entry.result.includes('Demo result') : entry.category === filter)))
  const selectedTotal = history.filter((entry) => entry.date === selectedKey)
  const monthTitle = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month)

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const startOffset = (first.getDay() + 6) % 7
    const start = shiftDate(first, -startOffset)
    const count = view === 'Monthly' ? 42 : 7
    const weekStart = view === 'Weekly' ? shiftDate(selected, -((selected.getDay() + 6) % 7)) : start
    return Array.from({ length: count }, (_, index) => shiftDate(weekStart, index))
  }, [month, view, selected])

  const moveMonth = (delta: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1))
  const moveWeek = (delta: number) => setSelected((current) => shiftDate(current, delta * 7))

  return <>
    <PageIntro eyebrow="Your activity history" title="Activity calendar">
      Review sample activities, verification attempts, and companion milestones. Empty days are simply open space to begin again.
    </PageIntro>
    <div className="calendar-layout">
      <section className="card calendar-card">
        <div className="calendar-toolbar"><div className="filter-buttons" role="group" aria-label="Calendar view">{(['Monthly', 'Weekly'] as const).map((item) => <button key={item} className={view === item ? 'filter-active' : ''} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}</div><button className="button button-green" onClick={() => { setSelected(today); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)) }}>Today</button></div>
        <div className="month-toolbar"><button className="icon-button" aria-label={view === 'Monthly' ? 'Previous month' : 'Previous week'} onClick={() => view === 'Monthly' ? moveMonth(-1) : moveWeek(-1)}><ArrowLeft size={18} /></button><strong>{view === 'Monthly' ? monthTitle : `Week of ${new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(cells[0])}`}</strong><button className="icon-button" aria-label={view === 'Monthly' ? 'Next month' : 'Next week'} onClick={() => view === 'Monthly' ? moveMonth(1) : moveWeek(1)}><ArrowRight size={18} /></button></div>
        <div className="calendar-grid" role="grid" aria-label={monthTitle}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <div className="calendar-weekday" role="columnheader" key={day}>{day}</div>)}
          {cells.map((date) => {
            const entries = history.filter((item) => item.date === keyOf(date))
            const otherMonth = date.getMonth() !== month.getMonth() && view === 'Monthly'
            const isToday = keyOf(date) === keyOf(today)
            const isSelected = keyOf(date) === selectedKey
            return <button key={keyOf(date)} className={`calendar-day ${otherMonth ? 'calendar-day-muted' : ''} ${isToday ? 'calendar-day-today' : ''} ${isSelected ? 'calendar-day-selected' : ''}`} onClick={() => setSelected(date)} aria-pressed={isSelected} aria-label={`${new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(date)}, ${entries.length} activity ${entries.length === 1 ? 'entry' : 'entries'}`}>
              <span>{date.getDate()}</span><span className="calendar-dots">{entries.some((entry) => entry.category === 'Physical') && <i className="dot-physical" />}{entries.some((entry) => entry.category === 'Cognitive') && <i className="dot-cognitive" />}</span>
            </button>
          })}
        </div>
        <div className="calendar-legend"><span><i className="dot-physical" />Physical</span><span><i className="dot-cognitive" />Cognitive</span><span><i className="dot-coral" />Incomplete attempt</span></div>
      </section>
      <aside className="card day-summary">
        <p className="eyebrow"><span />Daily activity · Demo history</p><h2>{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric' }).format(selected)}</h2>
        <div className="calendar-filters" role="group" aria-label="Filter day activity">{['All', 'Physical', 'Cognitive', 'Verified'].map((item) => <button key={item} className={filter === item ? 'mini-filter-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <div className="day-summary-badges"><Badge tone="green">+{selectedEntries.reduce((sum, item) => sum + item.xp, 0)} XP</Badge><Badge tone="yellow">Mood: {selectedEntries.length ? 'Focused' : 'Resting'}</Badge></div>
        {selectedEntries.length ? <div className="history-list">{selectedEntries.map((entry, index) => { const task = tasks.find((item) => item.id === entry.taskId); return <article key={`${entry.taskId}-${index}`} className="history-entry"><div><strong>{task?.title ?? 'Activity'}</strong><span>{entry.category} · {entry.result}</span></div><b>+{entry.xp} XP</b></article> })}</div> : <div className="empty-state"><span className="empty-icon"><CalendarDays size={19} /></span><strong>No sample activity</strong><p>This day is open. Your demo records are kept separate from real activity.</p></div>}
        <p className="sample-count">{selectedTotal.length} sample {selectedTotal.length === 1 ? 'entry' : 'entries'} on this day</p>
      </aside>
    </div>
  </>
}

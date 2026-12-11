import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AttributePanels, Badge, PageIntro } from '../components'

export function HabitsPage() {
  const [period, setPeriod] = useState('7 days')
  return <>
    <PageIntro eyebrow="Activity analytics" title="Habits & attributes">
      Sprout’s attributes reflect verified in-app activity, not your health, fitness, or intelligence. Both charts use the same 0–100 scale.
    </PageIntro>
    <div className="period-switch" role="group" aria-label="Activity period">{['7 days', '30 days', 'All time'].map((item) => <button key={item} className={period === item ? 'period-active' : ''} aria-pressed={period === item} onClick={() => setPeriod(item)}>{item}</button>)}</div>
    <AttributePanels />
    <div className="habits-bottom-grid">
      <section className="card panel-card"><div className="panel-heading"><div><p className="eyebrow"><span />{period}</p><h2>Activity summary</h2></div><Badge tone="green"><CheckCircle2 size={13} />Demo history</Badge></div><div className="summary-stat-grid"><div><strong>8</strong><span>Activities logged</span></div><div><strong>6</strong><span>App or sensor verified</span></div><div><strong>75%</strong><span>Completion rate</span></div></div><p className="muted">Self-reports earn personal XP. Only app and sensor demo results contribute to the sample attribute history.</p></section>
      <section className="card panel-card what-counts"><p className="eyebrow"><span />How progress works</p><h2>What counts?</h2><p>Verified activities add progress to one related companion attribute. Self-reports earn XP without changing attributes. Rarity never changes task rewards or leaderboard rank.</p><Link to="/calendar" className="subtle-link">See activity history <ArrowRight size={14} /></Link></section>
    </div>
  </>
}

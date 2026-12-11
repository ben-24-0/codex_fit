import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Clock3, MapPin, ShieldCheck } from 'lucide-react'
import { Badge, PageIntro } from '../components'
import { tasks } from '../data'
import { useAuth } from '../lib/auth'
import { getOpenRun, getRunHistory } from '../features/run-one-mile/run-api'
import type { RunSession } from '../features/run-one-mile/types'

export function TodayPage() {
  const { user, loading: authLoading, configured } = useAuth()
  const [latest, setLatest] = useState<RunSession | null>(null)
  const [unfinished, setUnfinished] = useState<RunSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const runTask = tasks.find((task) => task.id === 'run-one-mile')!

  useEffect(() => {
    if (!user || !configured) return
    let active = true
    setLoading(true)
    void Promise.all([getOpenRun(), getRunHistory()]).then(([openRun, history]) => {
      if (!active) return
      setUnfinished(openRun)
      setLatest(history.find((run) => run.status === 'completed') ?? null)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Saved run data could not be loaded.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user, configured])

  const status = unfinished ? 'In progress' : latest ? 'Previously completed' : 'Ready'
  return <>
    <PageIntro eyebrow="Phase 2 · first real task" title="Today">A focused first release: one real, sensor-checked mile with private saved history.</PageIntro>
    <section className="card real-task-card">
      <div className="real-task-heading"><div><p className="eyebrow"><span />Physical · Endurance</p><h2>{runTask.title}</h2></div><Badge tone={latest ? 'green' : 'blue'}>{status}</Badge></div>
      <p>{runTask.instructions}</p>
      <div className="real-task-facts"><span><MapPin size={16} />GPS distance</span><span><Activity size={16} />Accelerometer + gyroscope check</span><span><Clock3 size={16} />Time varies</span></div>
      <div className="real-task-disclosure"><ShieldCheck size={17} /><span>Use a phone with GPS and motion sensors. Keep this HTTPS page visible during the run; it may pause when backgrounded.</span></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {loading && <p className="muted" role="status">Loading your saved run…</p>}
      {!user && !authLoading && <p className="muted">Sign in before starting so the server can create and save your private run session.</p>}
      <div className="real-task-actions"><Link className="button button-blue" to="/run-one-mile">{unfinished ? 'Open unfinished run' : 'Start Run 1 mile'}<ArrowRight size={15} /></Link>{user && <Link className="button button-plain" to="/runs">Private run history</Link>}</div>
      {latest && <p className="real-task-latest">Most recent verified mile: {((latest.distance_meters ?? 0) / 1609.344).toFixed(2)} mi · {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(latest.ended_at ?? latest.created_at))}</p>}
    </section>
    <p className="run-limits">Only this run task is connected to real persistence in this release. Other Phase 1 pages remain separate demo screens.</p>
  </>
}

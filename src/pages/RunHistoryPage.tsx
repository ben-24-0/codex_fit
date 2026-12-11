import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, PageIntro } from '../components'
import { AuthPanel } from '../components/AuthPanel'
import { useAuth } from '../lib/auth'
import { getRunHistory } from '../features/run-one-mile/run-api'
import type { RunSession } from '../features/run-one-mile/types'

function duration(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds % 3600 / 60)
  const remainder = seconds % 60
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}` : `${minutes}:${String(remainder).padStart(2, '0')}`
}

export function RunHistoryPage() {
  const { user, loading, configured } = useAuth()
  const [runs, setRuns] = useState<RunSession[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user || !configured) return
    let active = true
    setBusy(true)
    void getRunHistory().then((result) => { if (active) setRuns(result) }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Run history could not be loaded.')
    }).finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [user, configured])

  if (loading) return <div className="card loading-card" role="status">Restoring your account…</div>
  if (!user) return <AuthPanel />

  return <>
    <PageIntro eyebrow="Private activity" title="Run history">Saved results for this account. Exact GPS samples are not kept after server validation.</PageIntro>
    <div className="run-history-actions"><Link className="button button-blue" to="/run-one-mile">Open Run 1 mile</Link></div>
    {error && <p className="auth-error" role="alert">{error}</p>}
    {busy && <div className="card loading-card" role="status">Loading saved runs…</div>}
    {!busy && !error && runs.length === 0 && <div className="card empty-state"><strong>No saved runs yet</strong><p>Your completed and rejected attempts will appear here.</p></div>}
    <section className="run-history-list" aria-label="Saved run attempts">
      {runs.map((run) => <article className="card run-history-card" key={run.id}>
        <div className="run-history-heading"><div><p className="eyebrow"><span />{run.status === 'completed' ? 'Run completed' : 'Run attempt'}</p><h2>Run 1 mile</h2></div><Badge tone={run.verification_status === 'passed' ? 'green' : 'coral'}>{run.verification_status === 'passed' ? 'Sensor checks passed' : run.status === 'discarded' ? 'Discarded' : 'Not verified'}</Badge></div>
        <p className="run-history-date">{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(run.ended_at ?? run.created_at))}</p>
        <div className="run-history-metrics"><div><strong>{((run.distance_meters ?? 0) / 1609.344).toFixed(2)} mi</strong><span>Accepted GPS distance</span></div><div><strong>{duration(run.active_duration_seconds)}</strong><span>Active time</span></div><div><strong>{run.step_count ?? '—'}</strong><span>Step estimate</span></div><div><strong>{run.average_cadence_spm ? `${Math.round(run.average_cadence_spm)} spm` : '—'}</strong><span>Average cadence</span></div></div>
        {run.result_message && <p className={run.verification_status === 'passed' ? 'auth-success' : 'run-history-note'}>{run.result_message}</p>}
        <p className="muted">Browser sensor checks are not cryptographic proof of a human run.</p>
      </article>)}
    </section>
  </>
}

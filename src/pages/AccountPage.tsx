import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, PageIntro } from '../components'
import { AuthPanel } from '../components/AuthPanel'
import { useAuth } from '../lib/auth'

export function AccountPage() {
  const { user, loading, configured, signOut } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    setBusy(true)
    setError('')
    try {
      await signOut()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not sign out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="card loading-card" role="status">Checking your account…</div>
  if (!configured || !user) return <AuthPanel />

  return <>
    <PageIntro eyebrow="Your Sidequest account" title="Account">Manage the account that keeps your run results private.</PageIntro>
    <section className="card account-page-card">
      <Badge tone="green">Signed in</Badge>
      <h2>{user.email}</h2>
      <p>Your one-mile run sessions are saved to this account.</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <div className="account-page-actions">
        <Button variant="dark" onClick={() => void handleSignOut()} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</Button>
        <Link className="button button-plain" to="/today">Back to Today</Link>
      </div>
    </section>
  </>
}

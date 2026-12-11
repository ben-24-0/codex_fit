import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import { Badge, Button } from '../components'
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

  return <main className="auth-page">
    <Link to={user ? '/today' : '/'} className="brand auth-page-brand"><span className="brand-mark"><Leaf size={18} /></span><strong>Sidequest<span>.</span></strong></Link>
    <div className="auth-page-layout">
      <section className="auth-page-copy">
        <p className="eyebrow"><span />Fitness, focus, and a little companion</p>
        <h1>Your next small step starts here.</h1>
        <p>Sign in or create an account to keep your progress and private mile run together.</p>
      </section>
      <div className="auth-page-content">
        {loading ? <div className="card loading-card" role="status">Checking your account…</div> : !configured || !user ? <AuthPanel showIntro={false} /> : <section className="card auth-panel account-page-card">
          <Badge tone="green">Signed in</Badge>
          <h2>{user.email}</h2>
          <p>Your one-mile run sessions are saved to this account.</p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="account-page-actions">
            <Button variant="dark" onClick={() => void handleSignOut()} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</Button>
            <Link className="button button-plain" to="/today">Continue to Sidequest</Link>
          </div>
        </section>}
      </div>
    </div>
  </main>
}

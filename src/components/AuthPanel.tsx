import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Badge, Button, PageIntro } from '../components.tsx'
import { useAuth } from '../lib/auth'

export function AuthPanel({ showIntro = true }: { showIntro?: boolean }) {
  const { configured, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/today'
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')
    try {
      if (mode === 'sign-in') {
        await signIn(email.trim(), password)
        navigate(returnPath, { replace: true })
      } else {
        const emailConfirmationRequired = await signUp(email.trim(), password)
        if (emailConfirmationRequired) setMessage('Account created. Check your email to confirm it, then sign in.')
        else navigate(returnPath, { replace: true })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication failed. Check your details and retry.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    {showIntro && <PageIntro eyebrow="Your Sidequest account" title="Sign in or create an account">Sign in or register to save your private mile run and pick up where you left off.</PageIntro>}
    <section className="card auth-panel">
      {!configured ? <>
        <Badge tone="yellow">Setup needed</Badge>
        <h2>Connect Supabase Auth</h2>
        <p>This feature needs a Supabase project before accounts or run records can be saved.</p>
        <ol><li>Apply the SQL migration in <code>supabase/migrations</code>.</li><li>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</li><li>Allow this app's HTTPS origin in Supabase Auth URL settings.</li></ol>
        <p className="muted">Configure your Supabase project and redeploy to enable accounts. No demo account is created.</p>
      </> : <>
        <div className="auth-mode-tabs" role="group" aria-label="Account action">
          <button type="button" className={mode === 'sign-in' ? 'filter-active' : ''} aria-pressed={mode === 'sign-in'} onClick={() => { setMode('sign-in'); setError(''); setMessage('') }}>Sign in</button>
          <button type="button" className={mode === 'sign-up' ? 'filter-active' : ''} aria-pressed={mode === 'sign-up'} onClick={() => { setMode('sign-up'); setError(''); setMessage('') }}>Create account</button>
        </div>
        <h2>{mode === 'sign-in' ? 'Welcome back' : 'Create your account'}</h2>
        <p>We ask for location and motion access only when you start a run.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>Email<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Password<input type="password" autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}
          <Button variant="blue" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'}</Button>
        </form>
        <p className="muted">Your saved run result stays private to your account.</p>
      </>}
    </section>
  </>
}

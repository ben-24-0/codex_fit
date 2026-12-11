import { useState } from 'react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { Bell, CalendarDays, ChartNoAxesCombined, ChevronDown, ChevronRight, Compass, Ellipsis, Flame, House, Info, Leaf, PawPrint, Settings, Users, X } from 'lucide-react'
import { useDemo } from './state'
import { useAuth } from './lib/auth'

const navigation = [
  { to: '/today', label: 'Today', icon: House },
  { to: '/habits', label: 'Habits', icon: ChartNoAxesCombined },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/collection', label: 'Collection', icon: PawPrint },
  { to: '/about', label: 'About', icon: Info },
]

const secondary = [
  { to: '/account', label: 'Account' },
  { to: '/habits', label: 'Habits' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/collection', label: 'Collection' },
  { to: '/profile', label: 'Profile' },
  { to: '/about', label: 'About' },
]

const titleForPath: Record<string, string> = {
  '/today': 'Today', '/run-one-mile': 'Run 1 mile', '/account': 'Account', '/habits': 'Habits', '/calendar': 'Calendar', '/explore': 'Explore', '/community': 'Community', '/collection': 'Collection', '/profile': 'Profile', '/about': 'About',
}

export function AppShell() {
  const { preferences } = useDemo()
  const { user, loading: authLoading, signOut } = useAuth()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [accountError, setAccountError] = useState('')
  const title = titleForPath[location.pathname] ?? 'Today'
  const initials = preferences.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  async function handleSignOut() {
    setSigningOut(true)
    setAccountError('')
    try {
      await signOut()
      setAccountOpen(false)
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : 'Could not sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <Link to="/today" className="brand"><span className="brand-mark"><Leaf size={18} /></span><strong>Sidequest<span>.</span></strong></Link>
      <p className="sidebar-label">Workspace</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}><Icon size={17} /><span>{label}</span>{location.pathname === to && <ChevronRight size={16} className="nav-arrow" />}</NavLink>)}
      </nav>
      <div className="streak-card"><span className="streak-icon"><Flame size={18} /></span><div><strong>3-day streak</strong><p>Small steps add up.</p></div></div>
      <div className="sidebar-bottom"><Link className="side-link" to="/onboarding"><Settings size={16} />Plan preferences</Link><Link className="side-link" to="/about"><Info size={16} />About Sidequest</Link></div>
    </aside>

    <div className="app-main">
      <header className="topbar">
        <div className="topbar-title"><span className="topbar-icon"><CalendarDays size={16} /></span>{title}</div>
        <div className="topbar-actions">
          <div className="popover-wrap"><button className="icon-button notification-button" aria-label="Notifications" aria-expanded={noticeOpen} onClick={() => setNoticeOpen((open) => !open)}><Bell size={18} /><i /></button>{noticeOpen && <div className="popover card"><strong>You're all caught up</strong><p>Challenge requests and reminders will appear here.</p><Link to="/community" onClick={() => setNoticeOpen(false)}>View community</Link></div>}</div>
          <div className="popover-wrap"><button className="account-button" aria-label={user ? 'Account menu' : 'Sign in or create an account'} onClick={() => { setAccountError(''); setAccountOpen((open) => !open) }} aria-expanded={accountOpen}><span className="avatar-initials">{initials}</span><span>{user?.email ?? preferences.name}</span><ChevronDown size={15} /></button>{accountOpen && <div className="popover card account-popover">{authLoading ? <span className="demo-caption">Checking your account…</span> : user ? <><p>Signed in as <strong>{user.email}</strong></p><Link to="/account" onClick={() => setAccountOpen(false)}>Account</Link><button onClick={() => void handleSignOut()} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button></> : <><p>Sign in or create an account to save private mile run results.</p><Link to="/account" onClick={() => setAccountOpen(false)}>Sign in / Register</Link></>}{accountError && <p className="auth-error" role="alert">{accountError}</p>}</div>}</div>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
    </div>

    <nav className="mobile-nav" aria-label="Mobile navigation">
      <NavLink to="/today" className={({ isActive }) => isActive ? 'mobile-active' : ''}><House size={17} /><span>Today</span></NavLink>
      <NavLink to="/explore" className={({ isActive }) => isActive ? 'mobile-active' : ''}><Compass size={17} /><span>Explore</span></NavLink>
      <NavLink to="/community" className={({ isActive }) => isActive ? 'mobile-active' : ''}><Users size={17} /><span>Community</span></NavLink>
      <button className={moreOpen ? 'mobile-active' : ''} onClick={() => setMoreOpen((open) => !open)} aria-expanded={moreOpen}><Ellipsis size={18} /><span>More</span></button>
      {moreOpen && <div className="mobile-more-menu card"><NavLink to="/account" onClick={() => setMoreOpen(false)}>{user ? 'Account' : 'Sign in / Register'}<ChevronRight size={15} /></NavLink>{secondary.filter((item) => item.to !== '/account').map((item) => <NavLink key={item.to} to={item.to} onClick={() => setMoreOpen(false)}>{item.label}<ChevronRight size={15} /></NavLink>)}<button className="mobile-menu-close" onClick={() => setMoreOpen(false)} aria-label="Close more menu"><X size={16} /></button></div>}
    </nav>
  </div>
}

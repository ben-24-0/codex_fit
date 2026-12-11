import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './AppShell'
import { RequireAuth } from './components/RequireAuth'
import { DemoProvider } from './state'
import { TodayPage } from './pages/TodayPage'
import { HabitsPage } from './pages/HabitsPage'
import { CalendarPage } from './pages/CalendarPage'
import { ExplorePage } from './pages/ExplorePage'
import { CommunityPage } from './pages/CommunityPage'
import { CollectionPage } from './pages/CollectionPage'
import { ProfilePage } from './pages/ProfilePage'
import { AboutPage } from './pages/AboutPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { RunOneMilePage } from './pages/RunOneMilePage'
import { AccountPage } from './pages/AccountPage'
import { AuthProvider, useAuth } from './lib/auth'

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <div className="auth-loading-page" role="status">Checking your account…</div>
  return <Navigate to={user ? '/today' : '/account'} replace />
}

export default function App() {
  return <BrowserRouter><AuthProvider><DemoProvider><Routes>
    <Route path="/" element={<HomeRedirect />} />
    <Route path="/account" element={<AccountPage />} />
    <Route path="/runs" element={<Navigate to="/today" replace />} />
    <Route element={<RequireAuth />}>
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/run-one-mile" element={<RunOneMilePage />} />
      <Route element={<AppShell />}>
        <Route path="/today" element={<TodayPage />} />
        <Route path="/habits" element={<HabitsPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/today" replace />} />
      </Route>
    </Route>
  </Routes></DemoProvider></AuthProvider></BrowserRouter>
}

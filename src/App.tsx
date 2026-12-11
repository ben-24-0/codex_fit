import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './AppShell'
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
import { AuthProvider } from './lib/auth'

export default function App() {
  return <BrowserRouter><AuthProvider><DemoProvider><Routes>
    <Route path="/onboarding" element={<OnboardingPage />} />
    <Route path="/run-one-mile" element={<RunOneMilePage />} />
    <Route path="/runs" element={<Navigate to="/today" replace />} />
    <Route element={<AppShell />}>
      <Route path="/" element={<Navigate to="/today" replace />} />
      <Route path="/today" element={<TodayPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/habits" element={<HabitsPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/collection" element={<CollectionPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Route>
  </Routes></DemoProvider></AuthProvider></BrowserRouter>
}

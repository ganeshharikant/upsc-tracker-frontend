import { useEffect, useState } from 'react'
import { BottomNav, type AppView } from './components/BottomNav'
import { Navbar } from './components/Navbar'
import { ActivityPage } from './pages/ActivityPage'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { ProfilePage } from './pages/ProfilePage'
import { RankingPage } from './pages/RankingPage'
import { SubjectsPage } from './pages/SubjectsPage'
import { TestsPage } from './pages/TestsPage'
import { TimerPage } from './pages/TimerPage'
import {
  checkHealth,
  fetchCurrentChallenge,
  fetchMe,
  logoutUser,
  type ChallengeSummary,
  type UserProfile,
} from './services/api'

export function App() {
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [view, setView] = useState<AppView>('home')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    checkHealth()
      .then(setApiHealthy)
      .catch(() => setApiHealthy(false))

    fetchMe()
      .then(async (profile) => {
        setUser(profile)
        try {
          setChallenge(await fetchCurrentChallenge())
        } catch {
          // Challenge summary is optional if unavailable
        }
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setCheckingSession(false)
      })
  }, [])

  async function handleAuthenticated(loggedIn: UserProfile) {
    setUser(loggedIn)
    setView('home')
    try {
      setChallenge(await fetchCurrentChallenge())
    } catch {
      // Challenge summary is optional if unavailable
    }
  }

  async function handleLogout() {
    setBusy(true)
    try {
      await logoutUser()
    } finally {
      setUser(null)
      setChallenge(null)
      setView('home')
      setBusy(false)
    }
  }

  return (
    <div className="page-wrap">
      <Navbar apiHealthy={apiHealthy} />

      <main className="main-content">
        {checkingSession ? (
          <section className="auth-card">
            <p className="card-subtitle">Checking session...</p>
          </section>
        ) : !user ? (
          <AuthPage onAuthenticated={handleAuthenticated} />
        ) : view === 'home' ? (
          <HomePage
            user={user}
            challenge={challenge}
            onOpenTimer={() => setView('timer')}
            onOpenSubjects={() => setView('subjects')}
          />
        ) : view === 'timer' ? (
          <TimerPage />
        ) : view === 'tests' ? (
          <TestsPage onOpenTimer={() => setView('timer')} />
        ) : view === 'activity' ? (
          <ActivityPage />
        ) : view === 'ranking' ? (
          <RankingPage />
        ) : view === 'subjects' ? (
          <SubjectsPage />
        ) : (
          <ProfilePage
            user={user}
            busy={busy}
            onUserUpdated={setUser}
            onOpenSubjects={() => setView('subjects')}
            onLogout={handleLogout}
          />
        )}
      </main>

      {user && <BottomNav view={view} onSelectView={setView} />}
    </div>
  )
}

export default App

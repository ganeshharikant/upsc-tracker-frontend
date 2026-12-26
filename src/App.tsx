import { useEffect, useState } from 'react'
import { BottomNav, type AppView } from './components/BottomNav'
import { Navbar } from './components/Navbar'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { ProfilePage } from './pages/ProfilePage'
import { SubjectsPage } from './pages/SubjectsPage'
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
          <HomePage user={user} challenge={challenge} />
        ) : view === 'timer' ? (
          <TimerPage />
        ) : view === 'subjects' ? (
          <SubjectsPage />
        ) : (
          <ProfilePage
            user={user}
            busy={busy}
            onUserUpdated={setUser}
            onLogout={handleLogout}
          />
        )}
      </main>

      {user && (
        <BottomNav view={view} busy={busy} onSelectView={setView} onLogout={handleLogout} />
      )}
    </div>
  )
}

export default App

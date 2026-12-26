import { useCallback, useEffect, useState } from 'react'
import { BottomNav, type AppView } from './components/BottomNav'
import { IconRail } from './components/IconRail'
import { Navbar } from './components/Navbar'
import { ActivityPage } from './pages/ActivityPage'
import { AuthPage, type AuthTab } from './pages/AuthPage'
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

const VIEW_PATHS: Record<AppView, string> = {
  home: '/home',
  timer: '/timer',
  subjects: '/subjects',
  tests: '/tests',
  activity: '/activity',
  ranking: '/ranking',
  profile: '/profile',
}

function parseViewFromPath(pathname: string): AppView | null {
  const clean = pathname.replace(/\/+$/, '') || '/'
  for (const [view, path] of Object.entries(VIEW_PATHS) as Array<[AppView, string]>) {
    if (clean === path) return view
  }
  return null
}

function parseAuthTabFromPath(pathname: string): AuthTab {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return clean === '/login' ? 'login' : 'register'
}

export function App() {
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [view, setView] = useState<AppView>(
    () => parseViewFromPath(window.location.pathname) ?? 'home',
  )
  const [authTab, setAuthTab] = useState<AuthTab>(() =>
    parseAuthTabFromPath(window.location.pathname),
  )
  const [timerMode, setTimerMode] = useState<'study' | 'test'>('study')
  const [busy, setBusy] = useState(false)

  const navigateView = useCallback((nextView: AppView, replace = false) => {
    setView(nextView)
    const targetPath = VIEW_PATHS[nextView]
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState(null, '', targetPath)
      } else {
        window.history.pushState(null, '', targetPath)
      }
    }
  }, [])

  const navigateAuth = useCallback((tab: AuthTab, replace = false) => {
    setAuthTab(tab)
    const targetPath = tab === 'login' ? '/login' : '/signup'
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState(null, '', targetPath)
      } else {
        window.history.pushState(null, '', targetPath)
      }
    }
  }, [])

  useEffect(() => {
    const onPopState = () => {
      const matchedView = parseViewFromPath(window.location.pathname)
      if (matchedView) {
        setView(matchedView)
      } else {
        setAuthTab(parseAuthTabFromPath(window.location.pathname))
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    checkHealth()
      .then(setApiHealthy)
      .catch(() => setApiHealthy(false))

    fetchMe()
      .then(async (profile) => {
        setUser(profile)
        const matched = parseViewFromPath(window.location.pathname)
        navigateView(matched ?? 'home', true)
        try {
          setChallenge(await fetchCurrentChallenge())
        } catch {
          // Challenge summary is optional if unavailable
        }
      })
      .catch(() => {
        setUser(null)
        const clean = window.location.pathname.replace(/\/+$/, '') || '/'
        if (clean !== '/login' && clean !== '/signup') {
          navigateAuth('register', true)
        }
      })
      .finally(() => {
        setCheckingSession(false)
      })
  }, [navigateAuth, navigateView])

  async function handleAuthenticated(loggedIn: UserProfile) {
    setUser(loggedIn)
    navigateView('home')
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
      navigateAuth('login')
      setBusy(false)
    }
  }

  return (
    <div className={`page-wrap ${user ? 'signed-in' : ''}`}>
      {user && (
        <IconRail
          activeView={view}
          busy={busy}
          onNavigate={navigateView}
          onLogout={handleLogout}
        />
      )}

      <Navbar apiHealthy={apiHealthy} />

      <main className="main-content">
        {checkingSession ? (
          <section className="auth-card">
            <p className="card-subtitle">Checking session...</p>
          </section>
        ) : !user ? (
          <AuthPage
            authTab={authTab}
            onTabChange={(tab) => navigateAuth(tab)}
            onAuthenticated={handleAuthenticated}
          />
        ) : view === 'home' ? (
          <HomePage
            user={user}
            challenge={challenge}
            onOpenTimer={(mode) => {
              setTimerMode(mode)
              navigateView('timer')
            }}
            onOpenSubjects={() => navigateView('subjects')}
            onOpenActivity={() => navigateView('activity')}
            onOpenRanking={() => navigateView('ranking')}
          />
        ) : view === 'timer' ? (
          <TimerPage initialMode={timerMode} />
        ) : view === 'tests' ? (
          <TestsPage onOpenTimer={() => navigateView('timer')} />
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
            onOpenSubjects={() => navigateView('subjects')}
            onLogout={handleLogout}
          />
        )}
      </main>

      {user && <BottomNav view={view} onSelectView={navigateView} />}
    </div>
  )
}

export default App

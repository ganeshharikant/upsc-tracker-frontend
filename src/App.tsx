import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  apiUrl,
  checkHealth,
  fetchCurrentChallenge,
  fetchMe,
  loginUser,
  logoutUser,
  registerUser,
  uploadMyAvatar,
  type ChallengeSummary,
  type UserProfile,
} from './services/api'

type AuthTab = 'login' | 'register'
type AppView = 'home' | 'profile'

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2.5 6.2L4.8 8.5L9.5 3.5"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function App() {
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)

  const [authTab, setAuthTab] = useState<AuthTab>('register')
  const [view, setView] = useState<AppView>('home')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [avatarVersion, setAvatarVersion] = useState<number>(0)

  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [regEmail, setRegEmail] = useState('')
  const [regUsername, setRegUsername] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regInvite, setRegInvite] = useState('')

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

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const loggedIn = await loginUser({
        username: loginUsername,
        password: loginPassword,
      })
      setUser(loggedIn)
      setLoginPassword('')
      setView('home')
      try {
        setChallenge(await fetchCurrentChallenge())
      } catch {
        // Ignore if challenge fetch fails
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      await registerUser({
        email: regEmail,
        username: regUsername,
        password: regPassword,
        invitation_code: regInvite,
      })
      setNotice('Account created. Sign in with your username and password.')
      setAuthTab('login')
      setLoginUsername(regUsername)
      setRegPassword('')
      setRegInvite('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    setError(null)
    setNotice(null)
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

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      await uploadMyAvatar(file)
      const updated = await fetchMe()
      setUser(updated)
      setAvatarVersion(Date.now())
      setNotice('Profile picture updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  return (
    <div className="page-wrap">
      <header className="navbar">
        <div className="navbar-inner">
          <h1 className="brand-logo">
            UPSC<span className="brand-dot">.</span>200
          </h1>
          <span className={`status-pill ${apiHealthy ? 'online' : ''}`}>
            <span className="status-dot" aria-hidden="true" />
            API: {apiHealthy === null ? 'checking' : apiHealthy ? 'online' : 'offline'}
          </span>
        </div>
      </header>

      <main className="main-content">
        {checkingSession ? (
          <section className="auth-card">
            <p className="card-subtitle">Checking session...</p>
          </section>
        ) : !user ? (
          <section className="auth-card">
            <div className="card-header">
              <h2 className="card-title">
                {authTab === 'register' ? 'Join UPSC 200' : 'Welcome back'}
              </h2>
              <p className="card-subtitle">
                {authTab === 'register'
                  ? 'Enter your invitation details to create your account.'
                  : 'Sign in with your username and password to continue.'}
              </p>
            </div>

            {error && (
              <div className="alert error" role="alert">
                {error}
              </div>
            )}
            {notice && (
              <div className="alert success" role="status">
                {notice}
              </div>
            )}

            <div className="segmented-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'login'}
                className={`segmented-tab ${authTab === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthTab('login')
                  setError(null)
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'register'}
                className={`segmented-tab ${authTab === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setAuthTab('register')
                  setError(null)
                }}
              >
                Sign up
              </button>
            </div>

            {authTab === 'login' ? (
              <form className="auth-form" onSubmit={handleLogin}>
                <div className="field">
                  <label htmlFor="login-username">Username</label>
                  <input
                    id="login-username"
                    type="text"
                    placeholder="Enter your username"
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-primary" type="submit" disabled={busy}>
                  {busy ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleRegister}>
                <div className="field">
                  <label htmlFor="reg-invite">Invitation code</label>
                  <input
                    id="reg-invite"
                    type="text"
                    placeholder="UPSC-XXXX-XXXX-XXXX"
                    value={regInvite}
                    onChange={(e) => setRegInvite(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-email">Invited email</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-username">Username</label>
                  <input
                    id="reg-username"
                    type="text"
                    placeholder="Choose a username"
                    autoComplete="username"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="reg-password">Password (min 8 chars)</label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-primary" type="submit" disabled={busy}>
                  {busy ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            )}

            <footer className="card-footer">
              <div className="trust-item">
                <span className="trust-badge">
                  <CheckIcon />
                </span>
                <span>Invite-only access</span>
              </div>
              <div className="trust-item">
                <span className="trust-badge">
                  <CheckIcon />
                </span>
                <span>Encrypted auth</span>
              </div>
            </footer>
          </section>
        ) : view === 'home' ? (
          <section className="auth-card">
            <div className="card-header">
              <h2 className="card-title">Welcome, {user.username}</h2>
              <p className="card-subtitle">You are signed in to the private UPSC challenge.</p>
            </div>
            {challenge && (
              <div className="meta-list">
                <div>
                  <strong>Challenge:</strong> {challenge.name} ({challenge.duration_days} days)
                </div>
                <div>
                  <strong>Participant limit:</strong> {challenge.participant_limit} aspirants
                </div>
                <div>
                  <strong>Timezone:</strong> {challenge.timezone}
                </div>
              </div>
            )}
            <p className="card-subtitle">
              Study slots, test slots, daily reports, and weekly rankings will appear here next.
            </p>
          </section>
        ) : (
          <section className="auth-card">
            <div className="card-header">
              <h2 className="card-title">Profile</h2>
              <p className="card-subtitle">Manage your account and profile picture.</p>
            </div>

            {error && (
              <div className="alert error" role="alert">
                {error}
              </div>
            )}
            {notice && (
              <div className="alert success" role="status">
                {notice}
              </div>
            )}

            <div className="avatar-row">
              {user.has_avatar && user.avatar_url ? (
                <img
                  className="avatar-img"
                  src={`${apiUrl(user.avatar_url)}?v=${avatarVersion}`}
                  alt={`${user.username} avatar`}
                />
              ) : (
                <div className="avatar-placeholder" aria-hidden="true">
                  {user.username.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <div>
                  <strong>{user.username}</strong>
                </div>
                <div className="card-subtitle">{user.email}</div>
              </div>
            </div>

            <div className="auth-form">
              <div className="field">
                <label htmlFor="avatar-upload">
                  Change profile picture (JPEG, PNG, or WebP, max 1 MB)
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  disabled={busy}
                />
              </div>

              <button
                className="btn-secondary"
                type="button"
                onClick={handleLogout}
                disabled={busy}
              >
                Log out
              </button>
            </div>
          </section>
        )}
      </main>

      {user && (
        <nav className="bottom-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-btn ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-btn ${view === 'profile' ? 'active' : ''}`}
            onClick={() => setView('profile')}
          >
            Profile
          </button>
          <button type="button" className="nav-btn" onClick={handleLogout} disabled={busy}>
            Log out
          </button>
        </nav>
      )}
    </div>
  )
}

export default App

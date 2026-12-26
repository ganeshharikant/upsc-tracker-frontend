import { useState, type FormEvent } from 'react'
import { loginUser, registerUser, type UserProfile } from '../services/api'

export type AuthTab = 'login' | 'register'

interface AuthPageProps {
  authTab: AuthTab
  onTabChange: (tab: AuthTab) => void
  onAuthenticated: (user: UserProfile) => void
}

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

export function AuthPage({
  authTab,
  onTabChange,
  onAuthenticated,
}: AuthPageProps) {
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function switchTab(next: AuthTab) {
    setError(null)
    onTabChange(next)
  }

  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [regEmail, setRegEmail] = useState('')
  const [regUsername, setRegUsername] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regInvite, setRegInvite] = useState('')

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
      setLoginPassword('')
      onAuthenticated(loggedIn)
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
      onTabChange('login')
      setLoginUsername(regUsername)
      setRegPassword('')
      setRegInvite('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">{authTab === 'register' ? 'Join UPSC 200' : 'Welcome back'}</h2>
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
          onClick={() => switchTab('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={authTab === 'register'}
          className={`segmented-tab ${authTab === 'register' ? 'active' : ''}`}
          onClick={() => switchTab('register')}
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
  )
}

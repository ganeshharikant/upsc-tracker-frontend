import { useEffect, useState } from 'react'
import type { AppView } from './BottomNav'

interface NavbarProps {
  apiHealthy: boolean | null
  signedIn: boolean
  activeView: AppView
  busy?: boolean
  onNavigate: (view: AppView) => void
  onLogout: () => void
}

const MENU_ITEMS: Array<{ view: AppView; label: string; hint: string }> = [
  { view: 'home', label: 'Home', hint: 'Dashboard & daily overview' },
  { view: 'timer', label: 'Study & Test Timer', hint: 'Start or resume active slot' },
  { view: 'subjects', label: 'Subjects', hint: 'Manage your study subjects' },
  { view: 'tests', label: 'Tests & Analysis', hint: 'Mock tests & error review' },
  { view: 'activity', label: 'Activity & Heatmap', hint: 'Daily, weekly & monthly reports' },
  { view: 'ranking', label: 'Weekly Ranking', hint: 'Leaderboard & weekly history' },
  { view: 'profile', label: 'Profile', hint: 'Account & avatar settings' },
]

export function Navbar({
  apiHealthy,
  signedIn,
  activeView,
  busy = false,
  onNavigate,
  onLogout,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  function handleSelect(view: AppView) {
    setMenuOpen(false)
    onNavigate(view)
  }

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-left">
            {signedIn && (
              <button
                type="button"
                className="hamburger-btn"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  {menuOpen ? (
                    <path
                      d="M5 5L15 15M15 5L5 15"
                      stroke="#0F172A"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M3 5.5H17M3 10H17M3 14.5H17"
                      stroke="#0F172A"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </button>
            )}
            <img
              src="/images/timer.png"
              alt=""
              className="brand-icon"
              width={28}
              height={28}
            />
            <h1 className="brand-logo">
              UPSC<span className="brand-dot">.</span>200
            </h1>
          </div>

          <span className={`status-pill ${apiHealthy ? 'online' : ''}`}>
            <span className="status-dot" aria-hidden="true" />
            API: {apiHealthy === null ? 'checking' : apiHealthy ? 'online' : 'offline'}
          </span>
        </div>
      </header>

      {signedIn && menuOpen && (
        <div
          className="drawer-backdrop"
          role="presentation"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="drawer-panel"
            aria-label="Site navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <span className="brand-logo">
                UPSC<span className="brand-dot">.</span>200
              </span>
              <span className="card-subtitle">Menu</span>
            </div>

            <div className="drawer-list">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  className={`drawer-item ${activeView === item.view ? 'active' : ''}`}
                  onClick={() => handleSelect(item.view)}
                >
                  <span className="drawer-item-title">{item.label}</span>
                  <span className="drawer-item-hint">{item.hint}</span>
                </button>
              ))}
            </div>

            <div className="drawer-footer">
              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => {
                  setMenuOpen(false)
                  onLogout()
                }}
              >
                Log out
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}

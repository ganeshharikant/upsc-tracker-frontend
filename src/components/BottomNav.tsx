export type AppView = 'home' | 'timer' | 'subjects' | 'profile'

interface BottomNavProps {
  view: AppView
  busy: boolean
  onSelectView: (view: AppView) => void
  onLogout: () => void
}

export function BottomNav({ view, busy, onSelectView, onLogout }: BottomNavProps) {
  return (
    <nav className="bottom-nav bottom-nav-5" aria-label="Primary navigation">
      <button
        type="button"
        className={`nav-btn ${view === 'home' ? 'active' : ''}`}
        onClick={() => onSelectView('home')}
      >
        Home
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'timer' ? 'active' : ''}`}
        onClick={() => onSelectView('timer')}
      >
        Timer
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'subjects' ? 'active' : ''}`}
        onClick={() => onSelectView('subjects')}
      >
        Subjects
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'profile' ? 'active' : ''}`}
        onClick={() => onSelectView('profile')}
      >
        Profile
      </button>
      <button type="button" className="nav-btn" onClick={onLogout} disabled={busy}>
        Log out
      </button>
    </nav>
  )
}

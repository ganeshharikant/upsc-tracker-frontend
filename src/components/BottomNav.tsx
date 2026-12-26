export type AppView = 'home' | 'tests' | 'activity' | 'ranking' | 'profile' | 'timer' | 'subjects'

interface BottomNavProps {
  view: AppView
  onSelectView: (view: AppView) => void
}

export function BottomNav({ view, onSelectView }: BottomNavProps) {
  return (
    <nav className="bottom-nav bottom-nav-5" aria-label="Primary navigation">
      <button
        type="button"
        className={`nav-btn ${view === 'home' || view === 'timer' ? 'active' : ''}`}
        onClick={() => onSelectView('home')}
      >
        Home
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'tests' ? 'active' : ''}`}
        onClick={() => onSelectView('tests')}
      >
        Tests
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'activity' ? 'active' : ''}`}
        onClick={() => onSelectView('activity')}
      >
        Activity
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'ranking' ? 'active' : ''}`}
        onClick={() => onSelectView('ranking')}
      >
        Ranking
      </button>
      <button
        type="button"
        className={`nav-btn ${view === 'profile' || view === 'subjects' ? 'active' : ''}`}
        onClick={() => onSelectView('profile')}
      >
        Profile
      </button>
    </nav>
  )
}

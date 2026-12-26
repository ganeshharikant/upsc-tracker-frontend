import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Timer,
  Trophy,
  User,
  type LucideIcon,
} from 'lucide-react'
import type { AppView } from './BottomNav'

interface IconRailProps {
  activeView: AppView
  busy?: boolean
  onNavigate: (view: AppView) => void
  onLogout: () => void
}

interface RailItem {
  view: AppView
  label: string
  hint: string
  Icon: LucideIcon
}

const RAIL_ITEMS: RailItem[] = [
  { view: 'home', label: 'Home', hint: 'Dashboard & daily overview', Icon: LayoutDashboard },
  { view: 'timer', label: 'Study & Test Timer', hint: 'Start or resume active slot', Icon: Timer },
  { view: 'subjects', label: 'Subjects', hint: 'Manage study subjects', Icon: BookOpen },
  { view: 'tests', label: 'Tests & Analysis', hint: 'Mock tests & error review', Icon: ClipboardCheck },
  { view: 'activity', label: 'Activity & Heatmap', hint: 'Daily, weekly & monthly reports', Icon: CalendarDays },
  { view: 'ranking', label: 'Weekly Ranking', hint: 'Leaderboard & weekly history', Icon: Trophy },
  { view: 'profile', label: 'Profile', hint: 'Account & avatar settings', Icon: User },
]

export function IconRail({ activeView, busy = false, onNavigate, onLogout }: IconRailProps) {
  return (
    <aside className="icon-rail" aria-label="Primary navigation">
      <button
        type="button"
        className="rail-brand"
        onClick={() => onNavigate('home')}
        aria-label="UPSC 200 Home"
      >
        U<span className="brand-dot">.</span>
      </button>

      <nav className="rail-nav">
        {RAIL_ITEMS.map(({ view, label, hint, Icon }) => {
          const isActive = activeView === view
          return (
            <div key={view} className="rail-item-wrap">
              <button
                type="button"
                className={`rail-btn ${isActive ? 'active' : ''}`}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(view)}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <div className="rail-tooltip" role="tooltip">
                <div className="rail-tooltip-title">{label}</div>
                <div className="rail-tooltip-hint">{hint}</div>
              </div>
            </div>
          )
        })}
      </nav>

      <div className="rail-item-wrap">
        <button
          type="button"
          className="rail-logout"
          aria-label="Log out"
          disabled={busy}
          onClick={onLogout}
        >
          <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div className="rail-tooltip" role="tooltip">
          <div className="rail-tooltip-title">Log out</div>
          <div className="rail-tooltip-hint">End current session</div>
        </div>
      </div>
    </aside>
  )
}

import { useEffect, useState } from 'react'
import { fetchDailyReport, type ChallengeSummary, type DailyReport, type UserProfile } from '../services/api'

interface HomePageProps {
  user: UserProfile
  challenge: ChallengeSummary | null
  onOpenTimer: () => void
  onOpenSubjects: () => void
}

function fmtHours(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

export function HomePage({ user, challenge, onOpenTimer, onOpenSubjects }: HomePageProps) {
  const [today, setToday] = useState<DailyReport | null>(null)

  useEffect(() => {
    fetchDailyReport().then(setToday).catch(() => {})
  }, [])

  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">Good day, {user.username}</h2>
        <p className="card-subtitle">
          {challenge
            ? `${challenge.name} · ${challenge.duration_days} days (${challenge.timezone})`
            : 'Private UPSC study challenge'}
        </p>
      </div>

      {today && (
        <div className="meta-list">
          <div>
            <strong>Today ({today.date}):</strong> {fmtHours(today.total_seconds)} total
          </div>
          <div className="card-subtitle">
            Study: {fmtHours(today.study_seconds)} · Test: {fmtHours(today.test_seconds)} · Slots:{' '}
            {today.slots.length}
          </div>
        </div>
      )}

      <div className="auth-form">
        <button type="button" className="btn-primary" onClick={onOpenTimer}>
          Start Study or Test Slot
        </button>
        <button type="button" className="btn-secondary" onClick={onOpenSubjects}>
          Manage Subjects
        </button>
      </div>
    </section>
  )
}

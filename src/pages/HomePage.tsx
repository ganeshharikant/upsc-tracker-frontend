import { useEffect, useState } from 'react'
import {
  fetchDailyReport,
  fetchWeeklyLeaderboard,
  type ChallengeSummary,
  type DailyReport,
  type UserProfile,
  type WeeklyLeaderboard,
} from '../services/api'

interface HomePageProps {
  user: UserProfile
  challenge: ChallengeSummary | null
  onOpenTimer: () => void
  onOpenSubjects: () => void
  onOpenActivity: () => void
  onOpenRanking: () => void
}

function fmtHours(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

function getChallengeProgress(challenge: ChallengeSummary | null): {
  dayLabel: string
  percent: number
} {
  if (!challenge) {
    return { dayLabel: 'Challenge active', percent: 0 }
  }
  if (!challenge.start_date) {
    return {
      dayLabel: `0 of ${challenge.duration_days} days (start date pending)`,
      percent: 0,
    }
  }
  const start = new Date(challenge.start_date)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  const currentDay = Math.max(1, Math.min(challenge.duration_days, diffDays))
  const percent = Math.min(100, Math.round((currentDay / challenge.duration_days) * 1000) / 10)
  return {
    dayLabel: `Day ${currentDay} of ${challenge.duration_days}`,
    percent,
  }
}

export function HomePage({
  user,
  challenge,
  onOpenTimer,
  onOpenSubjects,
  onOpenActivity,
  onOpenRanking,
}: HomePageProps) {
  const [today, setToday] = useState<DailyReport | null>(null)
  const [leaderboard, setLeaderboard] = useState<WeeklyLeaderboard | null>(null)

  useEffect(() => {
    fetchDailyReport().then(setToday).catch(() => {})
    fetchWeeklyLeaderboard('hours').then(setLeaderboard).catch(() => {})
  }, [])

  const myRankEntry = leaderboard?.entries.find((e) => e.user_id === user.id)
  const totalParticipants = leaderboard?.entries.length ?? challenge?.participant_limit ?? 5
  const progress = getChallengeProgress(challenge)

  return (
    <section className="auth-card home-card">
      <div className="home-hero">
        <div>
          <span className="eyebrow-pill">{challenge?.name ?? 'UPSC 200'}</span>
          <h2 className="card-title" style={{ marginTop: 8 }}>
            Good day, {user.username}
          </h2>
          <p className="card-subtitle">{progress.dayLabel}</p>
        </div>
      </div>

      <div className="progress-block">
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${Math.max(progress.percent, 4)}%` }} />
        </div>
        <div className="progress-meta">
          <span>{progress.percent}% completed</span>
          <span>{challenge?.timezone ?? 'Asia/Kolkata'}</span>
        </div>
      </div>

      <div className="kpi-grid">
        <button type="button" className="kpi-card" onClick={onOpenActivity}>
          <span className="kpi-label">Today&apos;s study</span>
          <strong className="kpi-value">{today ? fmtHours(today.study_seconds) : '0h 0m'}</strong>
          <span className="kpi-sub">
            {today ? `${today.slots.length} finished slots` : 'View daily report'}
          </span>
        </button>

        <button type="button" className="kpi-card" onClick={onOpenRanking}>
          <span className="kpi-label">Weekly rank</span>
          <strong className="kpi-value">
            {myRankEntry ? `#${myRankEntry.rank}` : '—'}{' '}
            <span className="kpi-denom">/ {totalParticipants}</span>
          </strong>
          <span className="kpi-sub">
            {myRankEntry ? `${fmtHours(myRankEntry.study_seconds)} this week` : 'View leaderboard'}
          </span>
        </button>
      </div>

      <div className="action-grid">
        <button type="button" className="action-card primary" onClick={onOpenTimer}>
          <span className="action-title">Study &amp; Test Timer</span>
          <span className="action-sub">Start a study slot or mock test</span>
        </button>

        <button type="button" className="action-card" onClick={onOpenSubjects}>
          <span className="action-title">Manage Subjects</span>
          <span className="action-sub">Add or rename your subjects</span>
        </button>
      </div>

      <div className="subject-list">
        <div className="section-row-head">
          <span className="section-heading">Today&apos;s activity</span>
          <button type="button" className="link-btn" onClick={onOpenActivity}>
            Full report
          </button>
        </div>

        {!today || today.slots.length === 0 ? (
          <div className="empty-box">
            <p className="card-subtitle">
              No finished slots today yet. Start a study or test slot to log your progress.
            </p>
          </div>
        ) : (
          today.slots.map((sl) => (
            <div key={sl.id} className="subject-row">
              <div>
                <div className="subject-title">
                  {sl.slot_type === 'study' ? sl.subject_name || 'Study' : sl.title || 'Mock Test'}
                </div>
                <div className="card-subtitle">
                  {sl.slot_type === 'study' ? 'Study slot' : 'Test slot'} · {sl.status}
                </div>
              </div>
              <span className="duration-badge">{fmtHours(sl.active_seconds)}</span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

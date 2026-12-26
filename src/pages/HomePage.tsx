import { useEffect, useState } from 'react'
import {
  fetchDailyReport,
  fetchWeeklyLeaderboard,
  getActiveSlot,
  type ChallengeSummary,
  type DailyReport,
  type SlotSession,
  type UserProfile,
  type WeeklyLeaderboard,
} from '../services/api'

interface HomePageProps {
  user: UserProfile
  challenge: ChallengeSummary | null
  onOpenTimer: (mode: 'study' | 'test') => void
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
  started: boolean
  dayLabel: string
  percent: number
} {
  if (!challenge || !challenge.start_date) {
    return {
      started: false,
      dayLabel: `0 of ${challenge?.duration_days ?? 200} days · Waiting for start date`,
      percent: 0,
    }
  }
  const start = new Date(challenge.start_date)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  const currentDay = Math.max(1, Math.min(challenge.duration_days, diffDays))
  const percent = Math.min(100, Math.round((currentDay / challenge.duration_days) * 1000) / 10)
  return {
    started: true,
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
  const [activeSlot, setActiveSlot] = useState<SlotSession | null>(null)

  useEffect(() => {
    fetchDailyReport().then(setToday).catch(() => {})
    fetchWeeklyLeaderboard('hours').then(setLeaderboard).catch(() => {})
    getActiveSlot().then(setActiveSlot).catch(() => {})
  }, [])

  const myRankEntry = leaderboard?.entries.find((e) => e.user_id === user.id)
  const totalParticipants = leaderboard?.entries.length ?? challenge?.participant_limit ?? 5
  const progress = getChallengeProgress(challenge)

  return (
    <section className="auth-card home-dashboard">
      {activeSlot && (
        <button
          type="button"
          className="active-banner"
          onClick={() => onOpenTimer(activeSlot.slot_type)}
        >
          <div>
            <div className="active-banner-title">
              Active {activeSlot.slot_type === 'study' ? activeSlot.subject_name || 'Study' : activeSlot.title || 'Mock Test'}
            </div>
            <div className="card-subtitle">
              Status: {activeSlot.status} · Tap to resume timer
            </div>
          </div>
          <span className="status-pill online">Resume</span>
        </button>
      )}

      <div className="home-grid">
        <div className="home-col">
          <div className="home-hero">
            <div>
              <span className="eyebrow-pill">{challenge?.name ?? 'UPSC 200'}</span>
              <h2 className="card-title" style={{ marginTop: 8 }}>
                Good day, {user.username}
              </h2>
              <p className="card-subtitle">{progress.dayLabel}</p>
            </div>
            <img
              src="/images/study_timer.png"
              alt="Study desk lamp and timer"
              className="hero-illustration"
            />
          </div>

          {progress.started ? (
            <div className="progress-block">
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
              </div>
              <div className="progress-meta">
                <span>{progress.percent}% completed</span>
                <span>{challenge?.timezone ?? 'Asia/Kolkata'}</span>
              </div>
            </div>
          ) : (
            <div className="progress-meta" style={{ marginBottom: 18 }}>
              <span>Duration: {challenge?.duration_days ?? 200} days</span>
              <span>{challenge?.timezone ?? 'Asia/Kolkata'}</span>
            </div>
          )}

          <div className="kpi-grid">
            <button type="button" className="kpi-card" onClick={onOpenActivity}>
              <span className="kpi-label">Today&apos;s prep</span>
              <strong className="kpi-value">
                {today ? fmtHours(today.total_seconds) : '0h 0m'}
              </strong>
              <span className="kpi-sub">
                Study {today ? fmtHours(today.study_seconds) : '0h 0m'} · Test{' '}
                {today ? fmtHours(today.test_seconds) : '0h 0m'}
              </span>
            </button>

            <button type="button" className="kpi-card" onClick={onOpenRanking}>
              <span className="kpi-label">Weekly rank</span>
              <strong className="kpi-value">
                {myRankEntry ? `#${myRankEntry.rank}` : '—'}{' '}
                <span className="kpi-denom">/ {totalParticipants}</span>
              </strong>
              <span className="kpi-sub">
                {myRankEntry ? `${fmtHours(myRankEntry.study_seconds)} study` : 'View leaderboard'}
              </span>
            </button>
          </div>

          <div className="action-grid">
            <button type="button" className="action-card primary" onClick={() => onOpenTimer('study')}>
              <img src="/images/timer.png" alt="" className="action-icon" />
              <span className="action-title">Start Study Slot</span>
              <span className="action-sub">Track subject study (max 2h)</span>
            </button>

            <button type="button" className="action-card lime" onClick={() => onOpenTimer('test')}>
              <img src="/images/test.png" alt="" className="action-icon" />
              <span className="action-title">Start Mock Test</span>
              <span className="action-sub">Timed test &amp; attempt count</span>
            </button>
          </div>
        </div>

        <div className="home-col">
          <div className="subject-list home-activity-list">
            <div className="section-row-head">
              <span className="section-heading">Today&apos;s activity</span>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="link-btn" onClick={onOpenSubjects}>
                  Subjects
                </button>
                <button type="button" className="link-btn" onClick={onOpenActivity}>
                  Full report
                </button>
              </div>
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
        </div>
      </div>
    </section>
  )
}

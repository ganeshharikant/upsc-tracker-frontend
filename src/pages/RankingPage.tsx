import { useEffect, useState } from 'react'
import {
  fetchWeeklyHistory,
  fetchWeeklyLeaderboard,
  type WeeklyLeaderboard,
  type WeekRecord,
} from '../services/api'

function fmtHours(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

export function RankingPage() {
  const [sortBy, setSortBy] = useState<'hours' | 'slots'>('hours')
  const [tab, setTab] = useState<'current' | 'history'>('current')
  const [leaderboard, setLeaderboard] = useState<WeeklyLeaderboard | null>(null)
  const [history, setHistory] = useState<WeekRecord[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchWeeklyLeaderboard(sortBy)
      .then(setLeaderboard)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load rankings'))

    fetchWeeklyHistory(sortBy)
      .then(setHistory)
      .catch(() => {})
  }, [sortBy])

  return (
    <section className="auth-card">
      <div className="card-header page-header-with-art">
        <div>
          <h2 className="card-title">Weekly Ranking</h2>
          <p className="card-subtitle">
            {leaderboard
              ? `Week: ${leaderboard.week_start} → ${leaderboard.week_end} (IST)`
              : 'Monday–Sunday IST leaderboard'}
          </p>
        </div>
        <img src="/images/weekly_rankings.png" alt="Weekly ranking podium" className="header-art" />
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <div className="segmented-tabs" role="tablist">
        <button
          type="button"
          className={`segmented-tab ${tab === 'current' ? 'active' : ''}`}
          onClick={() => setTab('current')}
        >
          This Week
        </button>
        <button
          type="button"
          className={`segmented-tab ${tab === 'history' ? 'active' : ''}`}
          onClick={() => setTab('history')}
        >
          Weekly History
        </button>
      </div>

      <div className="chip-group" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`btn-chip ${sortBy === 'hours' ? 'chip-active' : ''}`}
          onClick={() => setSortBy('hours')}
        >
          By Study Hours
        </button>
        <button
          type="button"
          className={`btn-chip ${sortBy === 'slots' ? 'chip-active' : ''}`}
          onClick={() => setSortBy('slots')}
        >
          By Finished Slots
        </button>
      </div>

      {tab === 'current' && leaderboard && (
        <div className="subject-list" style={{ marginTop: 0 }}>
          {leaderboard.entries.map((entry) => (
            <div key={entry.user_id} className="subject-row">
              <div>
                <div className="subject-title">
                  #{entry.rank} {entry.username}
                </div>
                <div className="card-subtitle">{entry.study_slots_count} finished study slots</div>
              </div>
              <strong>{fmtHours(entry.study_seconds)}</strong>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="auth-form">
          {history.length === 0 ? (
            <p className="card-subtitle">No completed weeks yet.</p>
          ) : (
            history.map((week) => (
              <div key={week.week_start} className="meta-list">
                <div>
                  <strong>
                    {week.week_label} ({week.week_start} → {week.week_end})
                  </strong>
                </div>
                {week.entries.map((entry) => (
                  <div key={entry.user_id} className="card-subtitle">
                    #{entry.rank} {entry.username} — {fmtHours(entry.study_seconds)} (
                    {entry.study_slots_count} slots)
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  )
}

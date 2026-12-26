import { useEffect, useState } from 'react'
import {
  fetchDailyReport,
  fetchHeatmap,
  fetchMonthlyReport,
  fetchWeeklyReport,
  type DailyReport,
  type HeatmapReport,
  type PeriodReport,
} from '../services/api'

function fmtHours(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  return `${h}h ${m}m`
}

export function ActivityPage() {
  const [tab, setTab] = useState<'daily' | 'summary' | 'heatmap'>('daily')
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(undefined)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [daily, setDaily] = useState<DailyReport | null>(null)
  const [weekly, setWeekly] = useState<PeriodReport | null>(null)
  const [monthly, setMonthly] = useState<PeriodReport | null>(null)
  const [heatmap, setHeatmap] = useState<HeatmapReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDailyReport({ date: selectedDate || undefined, userId: selectedUserId })
      .then((rep) => {
        setDaily(rep)
        if (!selectedDate) setSelectedDate(rep.date)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load daily report'))

    fetchHeatmap(selectedUserId)
      .then(setHeatmap)
      .catch(() => {})
  }, [selectedDate, selectedUserId])

  useEffect(() => {
    if (tab !== 'summary') return
    fetchWeeklyReport().then(setWeekly).catch(() => {})
    fetchMonthlyReport().then(setMonthly).catch(() => {})
  }, [tab])

  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">Activity & Reports</h2>
        <p className="card-subtitle">Daily, weekly, monthly reports & challenge heatmap (IST).</p>
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <div className="segmented-tabs segmented-tabs-3" role="tablist">
        <button
          type="button"
          className={`segmented-tab ${tab === 'daily' ? 'active' : ''}`}
          onClick={() => setTab('daily')}
        >
          Daily
        </button>
        <button
          type="button"
          className={`segmented-tab ${tab === 'summary' ? 'active' : ''}`}
          onClick={() => setTab('summary')}
        >
          Week / Month
        </button>
        <button
          type="button"
          className={`segmented-tab ${tab === 'heatmap' ? 'active' : ''}`}
          onClick={() => setTab('heatmap')}
        >
          Heatmap
        </button>
      </div>

      {(tab === 'daily' || tab === 'heatmap') && daily && daily.participants.length > 0 && (
        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="activity-participant">Participant</label>
          <select
            id="activity-participant"
            value={selectedUserId ?? daily.user_id}
            onChange={(e) => setSelectedUserId(Number(e.target.value))}
          >
            {daily.participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.username}
              </option>
            ))}
          </select>
        </div>
      )}

      {tab === 'daily' && daily && (
        <div className="auth-form">
          <div className="field">
            <label htmlFor="activity-date">Date (IST)</label>
            <input
              id="activity-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div className="meta-list">
            <div>
              <strong>Study:</strong> {fmtHours(daily.study_seconds)} · <strong>Test:</strong>{' '}
              {fmtHours(daily.test_seconds)} · <strong>Total:</strong> {fmtHours(daily.total_seconds)}
            </div>
          </div>

          <div className="subject-list" style={{ marginTop: 6 }}>
            {daily.slots.length === 0 ? (
              <p className="card-subtitle">No finished slots on {daily.date}.</p>
            ) : (
              daily.slots.map((sl) => (
                <div key={sl.id} className="subject-row">
                  <div>
                    <div className="subject-title">
                      {sl.slot_type === 'study' ? sl.subject_name || 'Study' : sl.title || 'Mock Test'}
                    </div>
                    <div className="card-subtitle">
                      {sl.slot_type.toUpperCase()} · {sl.status}
                    </div>
                  </div>
                  <strong>{fmtHours(sl.active_seconds)}</strong>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'summary' && (
        <div className="auth-form">
          {weekly && (
            <div className="meta-list">
              <div>
                <strong>This Week ({weekly.period_start} → {weekly.period_end})</strong>
              </div>
              <div>
                Study: {fmtHours(weekly.study_seconds)} · Test: {fmtHours(weekly.test_seconds)} · Total:{' '}
                {fmtHours(weekly.total_seconds)}
              </div>
              {weekly.subjects.map((sb) => (
                <div key={sb.subject_name} className="card-subtitle">
                  {sb.subject_name}: {fmtHours(sb.study_seconds)} ({sb.slot_count} slots)
                </div>
              ))}
            </div>
          )}
          {monthly && (
            <div className="meta-list">
              <div>
                <strong>This Month ({monthly.period_start} → {monthly.period_end})</strong>
              </div>
              <div>
                Study: {fmtHours(monthly.study_seconds)} · Test: {fmtHours(monthly.test_seconds)} · Total:{' '}
                {fmtHours(monthly.total_seconds)}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'heatmap' && heatmap && (
        <div className="subject-list" style={{ marginTop: 6 }}>
          {heatmap.days.length === 0 ? (
            <p className="card-subtitle">No activity recorded yet.</p>
          ) : (
            heatmap.days.map((d) => (
              <button
                key={d.date}
                type="button"
                className="subject-row"
                onClick={() => {
                  setSelectedDate(d.date)
                  setTab('daily')
                }}
              >
                <span className="subject-title">{d.date}</span>
                <span className="card-subtitle">
                  Study {fmtHours(d.study_seconds)} · Test {fmtHours(d.test_seconds)}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </section>
  )
}

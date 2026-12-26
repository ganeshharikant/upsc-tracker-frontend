import { useEffect, useMemo, useState } from 'react'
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

function getHeatLevel(totalSeconds: number): number {
  if (totalSeconds <= 0) return 0
  const hours = totalSeconds / 3600
  if (hours < 2) return 1
  if (hours < 4) return 2
  if (hours < 6) return 3
  return 4
}

function buildRecentDays(count: number): string[] {
  const days: string[] = []
  const now = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400 * 1000)
    const ist = new Date(d.getTime() + (5 * 60 + 30) * 60 * 1000)
    days.push(ist.toISOString().slice(0, 10))
  }
  return days
}

export function ActivityPage() {
  const [tab, setTab] = useState<'daily' | 'summary' | 'heatmap'>('heatmap')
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

  const dayMap = useMemo(() => {
    const map = new Map<string, { study: number; test: number; total: number }>()
    for (const d of heatmap?.days ?? []) {
      map.set(d.date, {
        study: d.study_seconds,
        test: d.test_seconds,
        total: d.total_seconds,
      })
    }
    return map
  }, [heatmap])

  const recent98Days = useMemo(() => buildRecentDays(98), [])
  const recent14Days = useMemo(() => buildRecentDays(14), [])
  const max14Seconds = useMemo(() => {
    let maxVal = 3600
    for (const date of recent14Days) {
      const entry = dayMap.get(date)
      if (entry && entry.total > maxVal) maxVal = entry.total
    }
    return maxVal
  }, [dayMap, recent14Days])

  const maxWeeklySubjSeconds = useMemo(() => {
    let maxVal = 3600
    for (const s of weekly?.subjects ?? []) {
      if (s.study_seconds > maxVal) maxVal = s.study_seconds
    }
    return maxVal
  }, [weekly])

  return (
    <section className="auth-card home-dashboard">
      <div className="card-header">
        <h2 className="card-title">Activity &amp; Analytics</h2>
        <p className="card-subtitle">Visual heatmap, 14-day trend graph, and IST reports.</p>
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <div className="segmented-tabs segmented-tabs-3" role="tablist">
        <button
          type="button"
          className={`segmented-tab ${tab === 'heatmap' ? 'active' : ''}`}
          onClick={() => setTab('heatmap')}
        >
          Graph &amp; Heatmap
        </button>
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
      </div>

      {(tab === 'daily' || tab === 'heatmap') && daily && daily.participants.length > 0 && (
        <div className="field" style={{ marginBottom: 16 }}>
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

      {tab === 'heatmap' && (
        <div className="auth-form">
          <div className="chart-card">
            <div className="section-row-head">
              <span className="section-heading">Last 14 Days (Study vs. Test)</span>
              <span className="card-subtitle">IST</span>
            </div>
            <div className="bar-chart" role="img" aria-label="14-day preparation bar chart">
              {recent14Days.map((date) => {
                const entry = dayMap.get(date) ?? { study: 0, test: 0, total: 0 }
                const studyPct = Math.round((entry.study / max14Seconds) * 100)
                const testPct = Math.round((entry.test / max14Seconds) * 100)
                return (
                  <button
                    key={date}
                    type="button"
                    className="bar-col"
                    title={`${date}: Study ${fmtHours(entry.study)}, Test ${fmtHours(entry.test)}`}
                    onClick={() => {
                      setSelectedDate(date)
                      setTab('daily')
                    }}
                  >
                    <div className="bar-stack">
                      {testPct > 0 && (
                        <div className="bar-seg test" style={{ height: `${Math.max(4, testPct)}%` }} />
                      )}
                      {studyPct > 0 && (
                        <div
                          className="bar-seg study"
                          style={{ height: `${Math.max(4, studyPct)}%` }}
                        />
                      )}
                    </div>
                    <span className="bar-label">{date.slice(8)}</span>
                  </button>
                )
              })}
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-dot study" /> Study
              </span>
              <span className="legend-item">
                <span className="legend-dot test" /> Test
              </span>
            </div>
          </div>

          <div className="chart-card">
            <div className="section-row-head">
              <span className="section-heading">Challenge Activity Heatmap (Last 14 Weeks)</span>
              <span className="card-subtitle">Tap a day</span>
            </div>
            <div className="heatmap-grid">
              {recent98Days.map((date) => {
                const entry = dayMap.get(date) ?? { study: 0, test: 0, total: 0 }
                const level = getHeatLevel(entry.total)
                return (
                  <button
                    key={date}
                    type="button"
                    className={`heat-cell level-${level}`}
                    title={`${date}: ${fmtHours(entry.total)} total (Study ${fmtHours(entry.study)}, Test ${fmtHours(entry.test)})`}
                    aria-label={`${date}: ${fmtHours(entry.total)}`}
                    onClick={() => {
                      setSelectedDate(date)
                      setTab('daily')
                    }}
                  />
                )
              })}
            </div>
            <div className="heatmap-legend">
              <span>Less</span>
              <span className="heat-cell level-0" />
              <span className="heat-cell level-1" />
              <span className="heat-cell level-2" />
              <span className="heat-cell level-3" />
              <span className="heat-cell level-4" />
              <span>More</span>
            </div>
          </div>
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
                  <span className="duration-badge">{fmtHours(sl.active_seconds)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'summary' && (
        <div className="auth-form">
          {weekly && (
            <div className="chart-card">
              <div className="section-row-head">
                <span className="section-heading">
                  This Week ({weekly.period_start} → {weekly.period_end})
                </span>
                <strong>{fmtHours(weekly.total_seconds)}</strong>
              </div>
              <p className="card-subtitle" style={{ marginBottom: 12 }}>
                Study: {fmtHours(weekly.study_seconds)} · Test: {fmtHours(weekly.test_seconds)}
              </p>

              {weekly.subjects.length === 0 ? (
                <p className="card-subtitle">No subject study logged this week yet.</p>
              ) : (
                <div className="horiz-bars">
                  {weekly.subjects.map((sb) => {
                    const pct = Math.max(6, Math.round((sb.study_seconds / maxWeeklySubjSeconds) * 100))
                    return (
                      <div key={sb.subject_name} className="horiz-bar-row">
                        <div className="horiz-bar-head">
                          <span className="subject-title">{sb.subject_name}</span>
                          <span className="card-subtitle">
                            {fmtHours(sb.study_seconds)} ({sb.slot_count} slots)
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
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
    </section>
  )
}

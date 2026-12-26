import { useEffect, useState, type FormEvent } from 'react'
import { listTests, submitTestAnalysis, type TestSlotItem } from '../services/api'

const MISTAKE_OPTIONS = [
  'Conceptual',
  'Silly Mistake',
  'Guesswork',
  'Time Pressure',
  'Not Revised',
]

function formatMins(seconds: number): string {
  const m = Math.round(seconds / 60)
  return `${Math.floor(m / 60)}h ${m % 60}m`
}

export function TestsPage({ onOpenTimer }: { onOpenTimer: () => void }) {
  const [tests, setTests] = useState<TestSlotItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [totalQ, setTotalQ] = useState('')
  const [correctC, setCorrectC] = useState('')
  const [incorrectC, setIncorrectC] = useState('')
  const [unattemptedC, setUnattemptedC] = useState('')
  const [marks, setMarks] = useState('')
  const [mistakes, setMistakes] = useState<string[]>([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    listTests()
      .then(setTests)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load tests'))
      .finally(() => setLoading(false))
  }, [])

  function toggleMistake(tag: string) {
    setMistakes((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selectedId) return
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const saved = await submitTestAnalysis(selectedId, {
        total_questions: totalQ ? Number(totalQ) : undefined,
        correct_count: correctC ? Number(correctC) : undefined,
        incorrect_count: incorrectC ? Number(incorrectC) : undefined,
        unattempted_count: unattemptedC ? Number(unattemptedC) : undefined,
        marks_obtained: marks ? Number(marks) : undefined,
        mistake_categories: mistakes,
        notes: notes.trim() || undefined,
      })
      setTests((prev) =>
        prev.map((t) => (t.slot_id === selectedId ? { ...t, analysis: saved } : t)),
      )
      setSelectedId(null)
      setTotalQ('')
      setCorrectC('')
      setIncorrectC('')
      setUnattemptedC('')
      setMarks('')
      setMistakes([])
      setNotes('')
      setNotice('Test analysis submitted (locked).')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit analysis')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-card">
      <div className="card-header page-header-with-art">
        <div>
          <h2 className="card-title">Tests & Mock Analysis</h2>
          <p className="card-subtitle">Submit one-time analysis after completing a test slot.</p>
        </div>
        <img src="/images/test.png" alt="Test analysis checklist" className="header-art" />
      </div>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert success" role="status">
          {notice}
        </div>
      )}

      <button type="button" className="btn-primary" onClick={onOpenTimer}>
        Open Test / Study Timer
      </button>

      {selectedId !== null && (
        <form className="auth-form" style={{ marginTop: 18 }} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="ta-total">Total questions</label>
            <input
              id="ta-total"
              type="number"
              min={0}
              value={totalQ}
              onChange={(e) => setTotalQ(e.target.value)}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ta-correct">Correct</label>
              <input
                id="ta-correct"
                type="number"
                min={0}
                value={correctC}
                onChange={(e) => setCorrectC(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ta-incorrect">Incorrect</label>
              <input
                id="ta-incorrect"
                type="number"
                min={0}
                value={incorrectC}
                onChange={(e) => setIncorrectC(e.target.value)}
              />
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ta-unattempted">Unattempted</label>
              <input
                id="ta-unattempted"
                type="number"
                min={0}
                value={unattemptedC}
                onChange={(e) => setUnattemptedC(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ta-marks">Marks obtained</label>
              <input
                id="ta-marks"
                type="number"
                step="0.01"
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Mistake categories</label>
            <div className="chip-group">
              {MISTAKE_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`btn-chip ${mistakes.includes(tag) ? 'chip-active' : ''}`}
                  onClick={() => toggleMistake(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="ta-notes">Notes</label>
            <input
              id="ta-notes"
              type="text"
              placeholder="Key takeaways"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <div className="timer-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Submitting...' : 'Submit once'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSelectedId(null)}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="subject-list">
        {loading ? (
          <p className="card-subtitle">Loading tests...</p>
        ) : tests.length === 0 ? (
          <p className="card-subtitle">No test slots recorded yet.</p>
        ) : (
          tests.map((t) => (
            <div key={t.slot_id} className="subject-row">
              <div>
                <div className="subject-title">{t.title || 'Mock Test'}</div>
                <div className="card-subtitle">
                  {formatMins(t.active_seconds)} · Attempted: {t.questions_attempted ?? '—'}
                </div>
                {t.analysis && (
                  <div className="card-subtitle">
                    Marks: {t.analysis.marks_obtained ?? '—'} ·{' '}
                    {t.analysis.mistake_categories.join(', ') || 'No mistake tags'}
                  </div>
                )}
              </div>
              {t.analysis ? (
                <span className="status-pill online">Analyzed</span>
              ) : t.status === 'completed' || t.status === 'auto_closed' ? (
                <button
                  type="button"
                  className="btn-chip"
                  onClick={() => {
                    setSelectedId(t.slot_id)
                    setError(null)
                  }}
                >
                  Analyze
                </button>
              ) : (
                <span className="status-pill">{t.status}</span>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  )
}

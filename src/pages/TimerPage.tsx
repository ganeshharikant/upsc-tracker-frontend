import { useEffect, useState, type FormEvent } from 'react'
import { SandglassTimer } from '../components/SandglassTimer'
import {
  apiUrl,
  getActiveSlot,
  heartbeatSlot,
  listSubjects,
  pauseSlot,
  resumeSlot,
  startSlot,
  stopSlot,
  type SlotSession,
  type StudySubject,
} from '../services/api'

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds)
  const hrs = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':')
}

export function TimerPage({ initialMode = 'study' }: { initialMode?: 'study' | 'test' }) {
  const [slot, setSlot] = useState<SlotSession | null>(null)
  const [subjects, setSubjects] = useState<StudySubject[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [mode, setMode] = useState<'study' | 'test'>(initialMode)
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(0)
  const [studyMinutes, setStudyMinutes] = useState<number>(60)
  const [testTitle, setTestTitle] = useState('')
  const [testMinutes, setTestMinutes] = useState<number>(120)
  const [questionsAttempted, setQuestionsAttempted] = useState<string>('')
  const [displayActive, setDisplayActive] = useState<number>(0)

  useEffect(() => {
    Promise.all([getActiveSlot(), listSubjects()])
      .then(([activeSlot, subjList]) => {
        setSlot(activeSlot)
        setSubjects(subjList)
        if (subjList.length > 0) {
          setSelectedSubjectId(subjList[0].id)
        }
        if (activeSlot) {
          setDisplayActive(activeSlot.active_seconds)
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load timer state'))
      .finally(() => setLoading(false))
  }, [])

  // Local 1-second display tick when running
  useEffect(() => {
    if (!slot || slot.status !== 'running') return

    const tick = window.setInterval(() => {
      setDisplayActive((prev) => {
        const next = Math.min(slot.max_duration_seconds, prev + 1)
        if (next >= slot.max_duration_seconds) {
          getActiveSlot()
            .then((refreshed) => {
              setSlot(refreshed)
              if (!refreshed) {
                setNotice('Slot reached its maximum duration and was finalized.')
              }
            })
            .catch(() => {})
        }
        return next
      })
    }, 1000)

    return () => window.clearInterval(tick)
  }, [slot])

  // 30-second heartbeat & pagehide beacon for running study slots
  useEffect(() => {
    if (!slot || slot.status !== 'running' || slot.slot_type !== 'study') return

    const hb = window.setInterval(() => {
      heartbeatSlot(slot.id)
        .then((updated) => {
          setSlot(updated)
          setDisplayActive(updated.active_seconds)
        })
        .catch(() => {})
    }, 30000)

    const onPageHide = () => {
      if (navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify({ reason: 'connection_lost' })], {
          type: 'application/json',
        })
        navigator.sendBeacon(apiUrl(`/api/v1/slots/${slot.id}/pause`), blob)
      }
    }
    window.addEventListener('pagehide', onPageHide)

    return () => {
      window.clearInterval(hb)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [slot])

  async function handleStart(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const created =
        mode === 'study'
          ? await startSlot({
              slot_type: 'study',
              subject_id: selectedSubjectId,
              max_duration_seconds: studyMinutes * 60,
            })
          : await startSlot({
              slot_type: 'test',
              title: testTitle.trim() || undefined,
              max_duration_seconds: testMinutes * 60,
            })
      setSlot(created)
      setDisplayActive(created.active_seconds)
      setQuestionsAttempted('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start slot')
    } finally {
      setBusy(false)
    }
  }

  async function handlePause() {
    if (!slot) return
    setError(null)
    setBusy(true)
    try {
      const updated = await pauseSlot(slot.id)
      setSlot(updated)
      setDisplayActive(updated.active_seconds)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not pause slot')
    } finally {
      setBusy(false)
    }
  }

  async function handleResume() {
    if (!slot) return
    setError(null)
    setBusy(true)
    try {
      const updated = await resumeSlot(slot.id)
      setSlot(updated)
      setDisplayActive(updated.active_seconds)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resume slot')
    } finally {
      setBusy(false)
    }
  }

  async function handleStop() {
    if (!slot) return
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const attempts =
        slot.slot_type === 'test' && questionsAttempted.trim() !== ''
          ? Number(questionsAttempted)
          : undefined
      const finished = await stopSlot(slot.id, attempts)
      setSlot(null)
      setDisplayActive(0)
      setNotice(
        `Finished ${finished.slot_type} slot (${formatDuration(finished.active_seconds)} recorded).`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not stop slot')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <section className="auth-card">
        <p className="card-subtitle">Loading timer...</p>
      </section>
    )
  }

  return (
    <section className="auth-card">
      <div className="card-header page-header-with-art">
        <div>
          <h2 className="card-title">{slot ? 'Active Slot' : 'Start a Slot'}</h2>
          <p className="card-subtitle">
            {slot
              ? `${slot.slot_type === 'study' ? slot.subject_name || 'Study' : slot.title || 'Mock Test'} — ${slot.status}`
              : 'Choose a study slot (up to 2 hours) or a test slot.'}
          </p>
        </div>
        <img
          src={
            (slot ? slot.slot_type : mode) === 'test'
              ? '/images/test.png'
              : '/images/study_timer.png'
          }
          alt=""
          className="header-art"
        />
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

      {slot ? (
        <div className="auth-form">
          <div className="timer-display">
            <SandglassTimer
              progress={
                slot.max_duration_seconds > 0
                  ? displayActive / slot.max_duration_seconds
                  : 0
              }
              status={slot.status === 'running' ? 'running' : 'paused'}
            />
            <div className="timer-clock">{formatDuration(displayActive)}</div>
            <div className="card-subtitle">
              Limit: {formatDuration(slot.max_duration_seconds)} · Remaining:{' '}
              {formatDuration(Math.max(0, slot.max_duration_seconds - displayActive))}
            </div>
          </div>

          {slot.slot_type === 'test' && (
            <div className="field">
              <label htmlFor="questions-attempted">Questions attempted (optional before stop)</label>
              <input
                id="questions-attempted"
                type="number"
                min={0}
                placeholder="e.g. 85"
                value={questionsAttempted}
                onChange={(e) => setQuestionsAttempted(e.target.value)}
              />
            </div>
          )}

          <div className="timer-actions">
            {slot.slot_type === 'study' && slot.status === 'running' && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handlePause}
                disabled={busy}
              >
                Pause
              </button>
            )}
            {slot.slot_type === 'study' && slot.status === 'paused' && (
              <button type="button" className="btn-primary" onClick={handleResume} disabled={busy}>
                Resume
              </button>
            )}
            <button type="button" className="btn-primary" onClick={handleStop} disabled={busy}>
              Stop slot
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="segmented-tabs" role="tablist" aria-label="Slot type">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'study'}
              className={`segmented-tab ${mode === 'study' ? 'active' : ''}`}
              onClick={() => setMode('study')}
            >
              Study slot
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'test'}
              className={`segmented-tab ${mode === 'test' ? 'active' : ''}`}
              onClick={() => setMode('test')}
            >
              Test slot
            </button>
          </div>

          <form className="auth-form" onSubmit={handleStart}>
            {mode === 'study' ? (
              <>
                <div className="field">
                  <label htmlFor="slot-subject">Subject</label>
                  <select
                    id="slot-subject"
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                    required
                  >
                    {subjects.length === 0 ? (
                      <option value={0}>Create a subject first</option>
                    ) : (
                      subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="study-minutes">Maximum duration (minutes, max 120)</label>
                  <input
                    id="study-minutes"
                    type="number"
                    min={1}
                    max={120}
                    value={studyMinutes}
                    onChange={(e) => setStudyMinutes(Number(e.target.value))}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="field">
                  <label htmlFor="test-title">Test name (optional)</label>
                  <input
                    id="test-title"
                    type="text"
                    placeholder="e.g. Prelims GS Mock 1"
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="test-minutes">Test duration (minutes)</label>
                  <input
                    id="test-minutes"
                    type="number"
                    min={1}
                    max={360}
                    value={testMinutes}
                    onChange={(e) => setTestMinutes(Number(e.target.value))}
                    required
                  />
                </div>
              </>
            )}

            <button
              className="btn-primary"
              type="submit"
              disabled={busy || (mode === 'study' && subjects.length === 0)}
            >
              {busy ? 'Starting...' : `Start ${mode} slot`}
            </button>
          </form>
        </>
      )}
    </section>
  )
}

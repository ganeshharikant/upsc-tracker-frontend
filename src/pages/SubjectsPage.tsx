import { useEffect, useState, type FormEvent } from 'react'
import { createSubject, listSubjects, renameSubject, type StudySubject } from '../services/api'

export function SubjectsPage() {
  const [subjects, setSubjects] = useState<StudySubject[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingName, setEditingName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    listSubjects()
      .then(setSubjects)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load subjects'))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const created = await createSubject(newName)
      setSubjects((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name)),
      )
      setNewName('')
      setNotice(`Added "${created.name}".`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create subject')
    } finally {
      setBusy(false)
    }
  }

  async function handleRename(id: number) {
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const updated = await renameSubject(id, editingName)
      setSubjects((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
      setEditingId(null)
      setEditingName('')
      setNotice(`Renamed to "${updated.name}".`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not rename subject')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">Subjects</h2>
        <p className="card-subtitle">Create and manage your personal UPSC subjects.</p>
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

      <form className="auth-form" onSubmit={handleCreate}>
        <div className="field">
          <label htmlFor="subject-name">New subject name</label>
          <input
            id="subject-name"
            type="text"
            placeholder="e.g. Indian Polity"
            minLength={2}
            maxLength={80}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
        </div>
        <button className="btn-primary" type="submit" disabled={busy}>
          {busy ? 'Saving...' : 'Add subject'}
        </button>
      </form>

      <div className="subject-list">
        {loading ? (
          <p className="card-subtitle">Loading subjects...</p>
        ) : subjects.length === 0 ? (
          <p className="card-subtitle">No subjects yet. Add your first subject above.</p>
        ) : (
          subjects.map((subj) => (
            <div key={subj.id} className="subject-row">
              {editingId === subj.id ? (
                <div className="subject-edit">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    aria-label="Rename subject"
                  />
                  <button
                    type="button"
                    className="btn-chip"
                    onClick={() => handleRename(subj.id)}
                    disabled={busy}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn-chip muted"
                    onClick={() => {
                      setEditingId(null)
                      setEditingName('')
                    }}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span className="subject-title">{subj.name}</span>
                  <button
                    type="button"
                    className="btn-chip"
                    onClick={() => {
                      setEditingId(subj.id)
                      setEditingName(subj.name)
                      setError(null)
                    }}
                  >
                    Rename
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  )
}

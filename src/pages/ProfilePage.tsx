import { useState, type ChangeEvent } from 'react'
import { apiUrl, fetchMe, uploadMyAvatar, type UserProfile } from '../services/api'

interface ProfilePageProps {
  user: UserProfile
  busy: boolean
  onUserUpdated: (user: UserProfile) => void
  onOpenSubjects: () => void
  onLogout: () => void
}

export function ProfilePage({
  user,
  busy,
  onUserUpdated,
  onOpenSubjects,
  onLogout,
}: ProfilePageProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [avatarVersion, setAvatarVersion] = useState<number>(0)

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setNotice(null)
    setUploading(true)
    try {
      await uploadMyAvatar(file)
      const updated = await fetchMe()
      onUserUpdated(updated)
      setAvatarVersion(Date.now())
      setNotice('Profile picture updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Avatar upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">Profile</h2>
        <p className="card-subtitle">Manage your account and profile picture.</p>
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

      <div className="avatar-row">
        {user.has_avatar && user.avatar_url ? (
          <img
            className="avatar-img"
            src={`${apiUrl(user.avatar_url)}?v=${avatarVersion}`}
            alt={`${user.username} avatar`}
          />
        ) : (
          <div className="avatar-placeholder" aria-hidden="true">
            {user.username.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div>
          <div>
            <strong>{user.username}</strong>
          </div>
          <div className="card-subtitle">{user.email}</div>
        </div>
      </div>

      <div className="auth-form">
        <div className="field">
          <label htmlFor="avatar-upload">
            Change profile picture (JPEG, PNG, or WebP, max 1 MB)
          </label>
          <input
            id="avatar-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            disabled={busy || uploading}
          />
        </div>

        <button
          className="btn-secondary"
          type="button"
          onClick={onOpenSubjects}
          disabled={busy || uploading}
        >
          Manage Subjects
        </button>

        <button
          className="btn-secondary"
          type="button"
          onClick={onLogout}
          disabled={busy || uploading}
        >
          Log out
        </button>
      </div>
    </section>
  )
}

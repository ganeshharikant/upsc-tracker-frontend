import type { ChallengeSummary, UserProfile } from '../services/api'

interface HomePageProps {
  user: UserProfile
  challenge: ChallengeSummary | null
}

export function HomePage({ user, challenge }: HomePageProps) {
  return (
    <section className="auth-card">
      <div className="card-header">
        <h2 className="card-title">Welcome, {user.username}</h2>
        <p className="card-subtitle">You are signed in to the private UPSC challenge.</p>
      </div>
      {challenge && (
        <div className="meta-list">
          <div>
            <strong>Challenge:</strong> {challenge.name} ({challenge.duration_days} days)
          </div>
          <div>
            <strong>Participant limit:</strong> {challenge.participant_limit} aspirants
          </div>
          <div>
            <strong>Timezone:</strong> {challenge.timezone}
          </div>
        </div>
      )}
      <p className="card-subtitle">
        Study slots, test slots, daily reports, and weekly rankings will appear here next.
      </p>
    </section>
  )
}

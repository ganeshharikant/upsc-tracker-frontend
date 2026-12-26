export interface UserProfile {
  id: number
  username: string
  email: string
  role: string
  has_avatar: boolean
  avatar_url: string | null
  created_at: string
}

export interface ChallengeSummary {
  id: number
  name: string
  start_date: string | null
  duration_days: number
  participant_limit: number
  timezone: string
}

export interface StudySubject {
  id: number
  user_id: number
  name: string
  created_at: string
  updated_at: string
}

interface ApiErrorPayload {
  error?: {
    code?: string
    message?: string
  }
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export function apiUrl(path: string): string {
  return `${BASE_URL}${path}`
}

async function parseResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T
  }
  const text = await res.text()
  const data = text ? (JSON.parse(text) as T & ApiErrorPayload) : ({} as T & ApiErrorPayload)
  if (!res.ok) {
    const message = data?.error?.message || `Request failed (${res.status})`
    throw new Error(message)
  }
  return data as T
}

export async function checkHealth(): Promise<boolean> {
  const res = await fetch(apiUrl('/health'))
  return res.ok
}

export async function registerUser(payload: {
  email: string
  username: string
  password: string
  invitation_code: string
}): Promise<UserProfile> {
  const res = await fetch(apiUrl('/api/v1/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = await parseResponse<{ user: UserProfile }>(res)
  return data.user
}

export async function loginUser(payload: {
  username: string
  password: string
}): Promise<UserProfile> {
  const res = await fetch(apiUrl('/api/v1/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = await parseResponse<{ user: UserProfile }>(res)
  return data.user
}

export async function logoutUser(): Promise<void> {
  const res = await fetch(apiUrl('/api/v1/auth/logout'), {
    method: 'POST',
    credentials: 'include',
  })
  await parseResponse<void>(res)
}

export async function fetchMe(): Promise<UserProfile> {
  const res = await fetch(apiUrl('/api/v1/users/me'), {
    credentials: 'include',
  })
  const data = await parseResponse<{ user: UserProfile }>(res)
  return data.user
}

export async function fetchCurrentChallenge(): Promise<ChallengeSummary> {
  const res = await fetch(apiUrl('/api/v1/challenges/current'), {
    credentials: 'include',
  })
  const data = await parseResponse<{ challenge: ChallengeSummary }>(res)
  return data.challenge
}

export async function uploadMyAvatar(file: File): Promise<{ avatar_url: string; content_type: string }> {
  const form = new FormData()
  form.append('avatar', file)
  const res = await fetch(apiUrl('/api/v1/users/me/avatar'), {
    method: 'PUT',
    credentials: 'include',
    body: form,
  })
  return parseResponse<{ avatar_url: string; content_type: string }>(res)
}

export async function listSubjects(): Promise<StudySubject[]> {
  const res = await fetch(apiUrl('/api/v1/subjects'), {
    credentials: 'include',
  })
  const data = await parseResponse<{ subjects: StudySubject[] }>(res)
  return data.subjects
}

export async function createSubject(name: string): Promise<StudySubject> {
  const res = await fetch(apiUrl('/api/v1/subjects'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ name }),
  })
  const data = await parseResponse<{ subject: StudySubject }>(res)
  return data.subject
}

export async function renameSubject(id: number, name: string): Promise<StudySubject> {
  const res = await fetch(apiUrl(`/api/v1/subjects/${id}`), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ name }),
  })
  const data = await parseResponse<{ subject: StudySubject }>(res)
  return data.subject
}

export interface SlotSession {
  id: number
  user_id: number
  challenge_id: number
  subject_id: number | null
  subject_name?: string | null
  slot_type: 'study' | 'test'
  title: string | null
  max_duration_seconds: number
  status: 'running' | 'paused' | 'completed' | 'auto_closed'
  started_at: string
  ended_at: string | null
  last_seen_at: string
  paused_seconds: number
  active_seconds: number
  remaining_seconds: number
  questions_attempted: number | null
}

export async function getActiveSlot(): Promise<SlotSession | null> {
  const res = await fetch(apiUrl('/api/v1/slots/active'), {
    credentials: 'include',
  })
  const data = await parseResponse<{ slot: SlotSession | null }>(res)
  return data.slot
}

export async function startSlot(payload: {
  slot_type: 'study' | 'test'
  subject_id?: number
  title?: string
  max_duration_seconds: number
}): Promise<SlotSession> {
  const res = await fetch(apiUrl('/api/v1/slots'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = await parseResponse<{ slot: SlotSession }>(res)
  return data.slot
}

export async function pauseSlot(id: number): Promise<SlotSession> {
  const res = await fetch(apiUrl(`/api/v1/slots/${id}/pause`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ reason: 'manual' }),
  })
  const data = await parseResponse<{ slot: SlotSession }>(res)
  return data.slot
}

export async function resumeSlot(id: number): Promise<SlotSession> {
  const res = await fetch(apiUrl(`/api/v1/slots/${id}/resume`), {
    method: 'POST',
    credentials: 'include',
  })
  const data = await parseResponse<{ slot: SlotSession }>(res)
  return data.slot
}

export async function heartbeatSlot(id: number): Promise<SlotSession> {
  const res = await fetch(apiUrl(`/api/v1/slots/${id}/heartbeat`), {
    method: 'POST',
    credentials: 'include',
  })
  const data = await parseResponse<{ slot: SlotSession }>(res)
  return data.slot
}

export async function stopSlot(id: number, questionsAttempted?: number): Promise<SlotSession> {
  const res = await fetch(apiUrl(`/api/v1/slots/${id}/stop`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(
      questionsAttempted === undefined ? {} : { questions_attempted: questionsAttempted },
    ),
  })
  const data = await parseResponse<{ slot: SlotSession }>(res)
  return data.slot
}

export interface TestAnalysis {
  slot_id: number
  total_questions: number | null
  correct_count: number | null
  incorrect_count: number | null
  unattempted_count: number | null
  marks_obtained: number | null
  mistake_categories: string[]
  notes: string | null
  submitted_at: string
}

export interface TestSlotItem {
  slot_id: number
  title: string | null
  status: string
  started_at: string
  ended_at: string | null
  active_seconds: number
  questions_attempted: number | null
  analysis: TestAnalysis | null
}

export interface ParticipantRef {
  id: number
  username: string
}

export interface DailyReport {
  date: string
  user_id: number
  username: string
  study_seconds: number
  test_seconds: number
  total_seconds: number
  slots: Array<{
    id: number
    slot_type: 'study' | 'test'
    subject_name: string | null
    title: string | null
    status: string
    started_at: string
    ended_at: string | null
    active_seconds: number
    questions_attempted: number | null
  }>
  participants: ParticipantRef[]
}

export interface PeriodReport {
  period_start: string
  period_end: string
  study_seconds: number
  test_seconds: number
  total_seconds: number
  subjects: Array<{
    subject_name: string
    study_seconds: number
    slot_count: number
  }>
}

export interface HeatmapReport {
  user_id: number
  username: string
  days: Array<{
    date: string
    study_seconds: number
    test_seconds: number
    total_seconds: number
  }>
  participants: ParticipantRef[]
}

export interface LeaderboardEntry {
  rank: number
  user_id: number
  username: string
  study_seconds: number
  study_slots_count: number
}

export interface WeeklyLeaderboard {
  week_start: string
  week_end: string
  sort_by: 'hours' | 'slots'
  entries: LeaderboardEntry[]
}

export interface WeekRecord {
  week_label: string
  week_start: string
  week_end: string
  entries: LeaderboardEntry[]
}

export async function listTests(): Promise<TestSlotItem[]> {
  const res = await fetch(apiUrl('/api/v1/tests'), { credentials: 'include' })
  const data = await parseResponse<{ tests: TestSlotItem[] }>(res)
  return data.tests
}

export async function submitTestAnalysis(
  slotId: number,
  payload: {
    total_questions?: number
    correct_count?: number
    incorrect_count?: number
    unattempted_count?: number
    marks_obtained?: number
    mistake_categories: string[]
    notes?: string
  },
): Promise<TestAnalysis> {
  const res = await fetch(apiUrl(`/api/v1/slots/${slotId}/analysis`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  const data = await parseResponse<{ analysis: TestAnalysis }>(res)
  return data.analysis
}

export async function fetchDailyReport(params?: {
  date?: string
  userId?: number
}): Promise<DailyReport> {
  const q = new URLSearchParams()
  if (params?.date) q.set('date', params.date)
  if (params?.userId) q.set('user_id', String(params.userId))
  const suffix = q.toString() ? `?${q.toString()}` : ''
  const res = await fetch(apiUrl(`/api/v1/reports/daily${suffix}`), {
    credentials: 'include',
  })
  const data = await parseResponse<{ report: DailyReport }>(res)
  return data.report
}

export async function fetchWeeklyReport(): Promise<PeriodReport> {
  const res = await fetch(apiUrl('/api/v1/reports/weekly'), { credentials: 'include' })
  const data = await parseResponse<{ report: PeriodReport }>(res)
  return data.report
}

export async function fetchMonthlyReport(): Promise<PeriodReport> {
  const res = await fetch(apiUrl('/api/v1/reports/monthly'), { credentials: 'include' })
  const data = await parseResponse<{ report: PeriodReport }>(res)
  return data.report
}

export async function fetchHeatmap(userId?: number): Promise<HeatmapReport> {
  const suffix = userId ? `?user_id=${userId}` : ''
  const res = await fetch(apiUrl(`/api/v1/reports/heatmap${suffix}`), {
    credentials: 'include',
  })
  const data = await parseResponse<{ heatmap: HeatmapReport }>(res)
  return data.heatmap
}

export async function fetchWeeklyLeaderboard(sort: 'hours' | 'slots'): Promise<WeeklyLeaderboard> {
  const res = await fetch(apiUrl(`/api/v1/rankings/weekly?sort=${sort}`), {
    credentials: 'include',
  })
  const data = await parseResponse<{ leaderboard: WeeklyLeaderboard }>(res)
  return data.leaderboard
}

export async function fetchWeeklyHistory(sort: 'hours' | 'slots'): Promise<WeekRecord[]> {
  const res = await fetch(apiUrl(`/api/v1/rankings/history?sort=${sort}`), {
    credentials: 'include',
  })
  const data = await parseResponse<{ weeks: WeekRecord[] }>(res)
  return data.weeks
}

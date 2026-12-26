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

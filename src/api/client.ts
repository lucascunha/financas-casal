import { getIdToken, refreshIfNeeded, logout } from '@/auth/cognito'

const API_URL = (import.meta.env.VITE_API_URL as string).replace(/\/$/, '')

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const ok = await refreshIfNeeded()
  if (!ok) {
    logout()
    throw new Error('Sessão expirada.')
  }

  const token = getIdToken()
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401 || res.status === 403) {
    logout()
    throw new Error('Acesso negado.')
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API error ${res.status}: ${text}`)
  }

  return res.json() as Promise<T>
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}

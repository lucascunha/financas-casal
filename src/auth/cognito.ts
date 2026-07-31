// Implementação do fluxo OAuth2 Authorization Code + PKCE para Cognito + Google.
// Não usa Amplify para manter o bundle pequeno.

const COGNITO_DOMAIN = import.meta.env.VITE_COGNITO_DOMAIN as string
const CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID as string
const REDIRECT_URI = `${window.location.origin}/callback`

const STORAGE_KEYS = {
  accessToken: 'rf_access_token',
  idToken: 'rf_id_token',
  refreshToken: 'rf_refresh_token',
  expiresAt: 'rf_expires_at',
  codeVerifier: 'rf_code_verifier',
}

// ── PKCE helpers ────────────────────────────────────────────────────────────

function randomBase64Url(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

async function sha256Base64Url(plain: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(plain)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

// ── Auth actions ─────────────────────────────────────────────────────────────

export async function login(): Promise<void> {
  const codeVerifier = randomBase64Url(64)
  const codeChallenge = await sha256Base64Url(codeVerifier)
  sessionStorage.setItem(STORAGE_KEYS.codeVerifier, codeVerifier)

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'openid email profile',
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    identity_provider: 'Google',
  })
  window.location.href = `${COGNITO_DOMAIN}/oauth2/authorize?${params}`
}

export async function handleCallback(code: string): Promise<void> {
  const codeVerifier = sessionStorage.getItem(STORAGE_KEYS.codeVerifier)
  if (!codeVerifier) throw new Error('Code verifier não encontrado. Tente fazer login novamente.')

  const res = await fetch(`${COGNITO_DOMAIN}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      code,
      code_verifier: codeVerifier,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Falha ao trocar código por tokens: ${text}`)
  }

  const tokens = await res.json()
  storeTokens(tokens)
  sessionStorage.removeItem(STORAGE_KEYS.codeVerifier)
}

export function logout(): void {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k))
  sessionStorage.removeItem(STORAGE_KEYS.codeVerifier)
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    logout_uri: `${window.location.origin}/login`,
  })
  window.location.href = `${COGNITO_DOMAIN}/logout?${params}`
}

// ── Token management ─────────────────────────────────────────────────────────

function storeTokens(tokens: {
  access_token: string
  id_token: string
  refresh_token?: string
  expires_in: number
}): void {
  localStorage.setItem(STORAGE_KEYS.accessToken, tokens.access_token)
  localStorage.setItem(STORAGE_KEYS.idToken, tokens.id_token)
  if (tokens.refresh_token) {
    localStorage.setItem(STORAGE_KEYS.refreshToken, tokens.refresh_token)
  }
  const expiresAt = Date.now() + tokens.expires_in * 1000
  localStorage.setItem(STORAGE_KEYS.expiresAt, String(expiresAt))
}

export function getAccessToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.accessToken)
}

// O ID token contém o claim `email` — usado para autenticar chamadas à API
export function getIdToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.idToken)
}

export function isAuthenticated(): boolean {
  const token = getAccessToken()
  const expiresAt = Number(localStorage.getItem(STORAGE_KEYS.expiresAt) ?? 0)
  return !!token && Date.now() < expiresAt
}

export async function refreshIfNeeded(): Promise<boolean> {
  if (isAuthenticated()) return true

  const refreshToken = localStorage.getItem(STORAGE_KEYS.refreshToken)
  if (!refreshToken) return false

  try {
    const res = await fetch(`${COGNITO_DOMAIN}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: CLIENT_ID,
        refresh_token: refreshToken,
      }),
    })
    if (!res.ok) return false
    const tokens = await res.json()
    storeTokens(tokens)
    return true
  } catch {
    return false
  }
}

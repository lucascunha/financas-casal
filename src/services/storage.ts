const KEYS = {
  institutions: 'reserva_familiar_institutions',
  investments: 'reserva_familiar_investments',
  history: 'reserva_familiar_history',
  settings: 'reserva_familiar_settings',
  // chave legada — usada apenas para migração automática
  legacyAccounts: 'reserva_familiar_accounts',
} as const

export function loadFromStorage<T>(key: keyof typeof KEYS, fallback: T): T {
  try {
    const raw = localStorage.getItem(KEYS[key])
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function saveToStorage<T>(key: keyof typeof KEYS, value: T): void {
  localStorage.setItem(KEYS[key], JSON.stringify(value))
}

export function removeFromStorage(key: keyof typeof KEYS): void {
  localStorage.removeItem(KEYS[key])
}

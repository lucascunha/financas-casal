// Abstração de acesso ao localStorage.
// Isola a serialização/deserialização em um único lugar.
// Quando o backend existir, só este arquivo muda.

const KEYS = {
  accounts: 'reserva_familiar_accounts',
  history: 'reserva_familiar_history',
  settings: 'reserva_familiar_settings',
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

export function clearStorage(key: keyof typeof KEYS): void {
  localStorage.removeItem(KEYS[key])
}

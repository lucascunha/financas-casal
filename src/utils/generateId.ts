// crypto.randomUUID() só funciona em contexto seguro (HTTPS ou localhost).
// Ao acessar pelo IP do WSL2 via HTTP, é necessário este fallback.
export function generateId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }
  // Fallback: combinação de timestamp + random com colisão negligenciável
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

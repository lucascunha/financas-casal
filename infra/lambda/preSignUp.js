// Cognito Pre-Sign-Up trigger: bloqueia emails não autorizados antes de criar o usuário.
exports.handler = async (event) => {
  const email = (event.request.userAttributes.email || '').toLowerCase()
  const allowed = (process.env.ALLOWED_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

  if (!allowed.includes(email)) {
    throw new Error(`Email não autorizado: ${email}`)
  }

  // Auto-confirma usuários federados (Google OAuth)
  event.response.autoConfirmUser = true
  event.response.autoVerifyEmail = true
  return event
}

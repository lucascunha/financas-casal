import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { handleCallback } from '@/auth/cognito'

export function CallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code')
    if (!code) {
      setError('Código de autorização não encontrado.')
      return
    }

    handleCallback(code)
      .then(() => navigate('/', { replace: true }))
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : 'Erro ao autenticar.'
        setError(msg)
      })
  }, [navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 max-w-sm w-full text-center">
          <p className="text-red-600 font-medium">Erro ao fazer login</p>
          <p className="text-sm text-gray-500 mt-2">{error}</p>
          <button
            onClick={() => (window.location.href = '/login')}
            className="mt-4 text-sm text-blue-600 hover:underline"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 text-sm mt-3">Autenticando...</p>
      </div>
    </div>
  )
}

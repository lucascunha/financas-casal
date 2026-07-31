import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { MobileNav } from './MobileNav'
import { isAuthenticated } from '@/auth/cognito'
import { useAppStore } from '@/store/useAppStore'

export function AppLayout() {
  const navigate = useNavigate()
  const reloadFromServer = useAppStore((s) => s.reloadFromServer)
  const isLoading = useAppStore((s) => s.isLoading)
  const error = useAppStore((s) => s.error)

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { replace: true })
      return
    }
    reloadFromServer()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 text-sm mt-3">Carregando...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl border border-red-100 p-8 max-w-sm w-full text-center">
          <p className="text-red-600 font-medium">Erro ao carregar dados</p>
          <p className="text-sm text-gray-500 mt-2">{error}</p>
          <button
            onClick={() => reloadFromServer()}
            className="mt-4 text-sm text-blue-600 hover:underline"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8 overflow-auto">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  )
}

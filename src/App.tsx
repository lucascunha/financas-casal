import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { InstitutionsPage } from '@/pages/InstitutionsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { BackupPage } from '@/pages/BackupPage'
import { LoginPage } from '@/pages/LoginPage'
import { CallbackPage } from '@/pages/CallbackPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/callback" element={<CallbackPage />} />

        {/* Rotas protegidas — AppLayout verifica autenticação */}
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="instituicoes" element={<InstitutionsPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          <Route path="backup" element={<BackupPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

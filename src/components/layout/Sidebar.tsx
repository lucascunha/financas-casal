import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CreditCard, Settings, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/contas', label: 'Contas', icon: CreditCard },
  { to: '/backup', label: 'Backup', icon: Download },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-56 bg-white border-r border-gray-100 h-screen sticky top-0 p-4">
      {/* Logo */}
      <div className="mb-8 px-2">
        <h1 className="text-lg font-bold text-gray-900">Reserva</h1>
        <p className="text-xs text-gray-500">Familiar</p>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

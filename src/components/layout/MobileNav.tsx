import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Building2, Settings, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/instituicoes', label: 'Instituições', icon: Building2 },
  { to: '/backup', label: 'Backup', icon: Download },
  { to: '/configuracoes', label: 'Config', icon: Settings },
]

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-40">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            cn(
              'flex-1 flex flex-col items-center py-2 text-xs font-medium transition-colors',
              isActive ? 'text-blue-700' : 'text-gray-500'
            )
          }
        >
          <Icon size={20} className="mb-0.5" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

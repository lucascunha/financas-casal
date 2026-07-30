import { Search, X } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export function AccountFilters() {
  const filters = useAppStore((s) => s.filters)
  const setFilter = useAppStore((s) => s.setFilter)
  const resetFilters = useAppStore((s) => s.resetFilters)
  const accounts = useAppStore((s) => s.accounts)

  const owners = [...new Set(accounts.map((a) => a.owner))].filter(Boolean)
  const institutions = [...new Set(accounts.map((a) => a.institution))].filter(Boolean)
  const types = [...new Set(accounts.map((a) => a.accountType))].filter(Boolean)

  const hasActiveFilter =
    filters.search || filters.owner || filters.institution || filters.accountType

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {/* Busca textual */}
      <div className="relative flex-1 min-w-48">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Buscar por instituição ou nome..."
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filtro por titular */}
      <select
        value={filters.owner}
        onChange={(e) => setFilter('owner', e.target.value)}
        className="py-2 px-3 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
      >
        <option value="">Todos os titulares</option>
        {owners.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>

      {/* Filtro por instituição */}
      <select
        value={filters.institution}
        onChange={(e) => setFilter('institution', e.target.value)}
        className="py-2 px-3 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
      >
        <option value="">Todas as instituições</option>
        {institutions.map((i) => (
          <option key={i} value={i}>
            {i}
          </option>
        ))}
      </select>

      {/* Filtro por tipo */}
      <select
        value={filters.accountType}
        onChange={(e) => setFilter('accountType', e.target.value)}
        className="py-2 px-3 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
      >
        <option value="">Todos os tipos</option>
        {types.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      {/* Limpar filtros */}
      {hasActiveFilter && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X size={14} />
          Limpar
        </button>
      )}
    </div>
  )
}

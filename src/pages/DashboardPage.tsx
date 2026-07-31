import { DashboardSummaryCards } from '@/components/dashboard/DashboardSummary'
import { ChartsSection } from '@/components/charts/ChartsSection'
import { InstitutionFilters } from '@/components/common/InstitutionFilters'

export function DashboardPage() {
  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Visão consolidada do patrimônio familiar
        </p>
      </div>

      <InstitutionFilters />

      <DashboardSummaryCards />
      <ChartsSection />
    </div>
  )
}

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { InstitutionCard } from '@/components/common/InstitutionCard'
import { InstitutionFilters } from '@/components/common/InstitutionFilters'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { InstitutionForm } from '@/components/forms/InstitutionForm'
import { InvestmentForm } from '@/components/forms/InvestmentForm'
import { UpdateBalanceForm } from '@/components/forms/UpdateBalanceForm'
import { useAppStore } from '@/store/useAppStore'
import { useFilteredInstitutions } from '@/hooks/useFilteredInstitutions'
import { generateId } from '@/utils/generateId'
import type { Institution, InvestmentType, InvestmentWithMetrics } from '@/types'

type ModalState =
  | { type: 'none' }
  | { type: 'createInstitution' }
  | { type: 'editInstitution'; institution: Institution }
  | { type: 'createInvestment'; institutionId: string }
  | { type: 'editInvestment'; investment: InvestmentWithMetrics }
  | { type: 'updateBalance'; investment: InvestmentWithMetrics }

export function InstitutionsPage() {
  const institutions = useFilteredInstitutions()
  const saveInstitution = useAppStore((s) => s.saveInstitution)
  const deleteInstitution = useAppStore((s) => s.deleteInstitution)
  const saveInvestment = useAppStore((s) => s.saveInvestment)
  const deleteInvestment = useAppStore((s) => s.deleteInvestment)
  const updateBalance = useAppStore((s) => s.updateBalance)

  const [modal, setModal] = useState<ModalState>({ type: 'none' })

  function handleSaveInstitution(values: { name: string; owner: string }) {
    const now = new Date().toISOString()
    if (modal.type === 'editInstitution') {
      saveInstitution({ ...modal.institution, ...values })
    } else {
      saveInstitution({ id: generateId(), ...values, createdAt: now })
    }
    setModal({ type: 'none' })
  }

  function handleSaveInvestment(values: {
    name: string
    investmentType: string
    objective?: string
    balance: number
    cdiPercentage: number
    notes?: string
  }) {
    const now = new Date().toISOString()
    const typed = { ...values, investmentType: values.investmentType as InvestmentType }

    if (modal.type === 'editInvestment') {
      saveInvestment({ ...modal.investment, ...typed, updatedAt: now })
    } else if (modal.type === 'createInvestment') {
      saveInvestment({
        id: generateId(),
        institutionId: modal.institutionId,
        ...typed,
        updatedAt: now,
        createdAt: now,
      })
    }
    setModal({ type: 'none' })
  }

  function handleUpdateBalance(newBalance: number) {
    if (modal.type !== 'updateBalance') return
    updateBalance(modal.investment.id, newBalance)
    setModal({ type: 'none' })
  }

  function handleDeleteInstitution(id: string) {
    if (confirm('Excluir esta instituição e todas as suas aplicações?')) {
      deleteInstitution(id)
    }
  }

  function handleDeleteInvestment(investment: InvestmentWithMetrics) {
    if (confirm(`Excluir a aplicação "${investment.name}"?`)) {
      deleteInvestment(investment.id)
    }
  }

  const totalCount = institutions.length

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Instituições</h1>
          <p className="text-gray-500 text-sm mt-1">
            {totalCount} instituição{totalCount !== 1 ? 's' : ''} encontrada{totalCount !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={() => setModal({ type: 'createInstitution' })}>
          <Plus size={16} />
          Nova Instituição
        </Button>
      </div>

      <InstitutionFilters />

      {institutions.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">Nenhuma instituição cadastrada</p>
          <p className="text-sm mt-1">Clique em "Nova Instituição" para começar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {institutions.map((inst) => (
            <InstitutionCard
              key={inst.id}
              institution={inst}
              onEditInstitution={() => setModal({ type: 'editInstitution', institution: inst })}
              onDeleteInstitution={() => handleDeleteInstitution(inst.id)}
              onAddInvestment={() => setModal({ type: 'createInvestment', institutionId: inst.id })}
              onEditInvestment={(inv) => setModal({ type: 'editInvestment', investment: inv })}
              onDeleteInvestment={handleDeleteInvestment}
              onUpdateBalance={(inv) => setModal({ type: 'updateBalance', investment: inv })}
            />
          ))}
        </div>
      )}

      {/* Modal: Criar/Editar Instituição */}
      <Modal
        open={modal.type === 'createInstitution' || modal.type === 'editInstitution'}
        onClose={() => setModal({ type: 'none' })}
        title={modal.type === 'editInstitution' ? 'Editar Instituição' : 'Nova Instituição'}
        size="sm"
      >
        <InstitutionForm
          defaultValues={modal.type === 'editInstitution' ? modal.institution : undefined}
          onSubmit={handleSaveInstitution}
          onCancel={() => setModal({ type: 'none' })}
        />
      </Modal>

      {/* Modal: Criar/Editar Aplicação */}
      <Modal
        open={modal.type === 'createInvestment' || modal.type === 'editInvestment'}
        onClose={() => setModal({ type: 'none' })}
        title={modal.type === 'editInvestment' ? 'Editar Aplicação' : 'Nova Aplicação'}
        size="lg"
      >
        <InvestmentForm
          defaultValues={modal.type === 'editInvestment' ? modal.investment : undefined}
          onSubmit={handleSaveInvestment}
          onCancel={() => setModal({ type: 'none' })}
        />
      </Modal>

      {/* Modal: Atualizar Saldo */}
      <Modal
        open={modal.type === 'updateBalance'}
        onClose={() => setModal({ type: 'none' })}
        title={
          modal.type === 'updateBalance'
            ? `Atualizar Saldo — ${modal.investment.name}`
            : 'Atualizar Saldo'
        }
        size="sm"
      >
        {modal.type === 'updateBalance' && (
          <UpdateBalanceForm
            currentBalance={modal.investment.balance}
            onSubmit={handleUpdateBalance}
            onCancel={() => setModal({ type: 'none' })}
          />
        )}
      </Modal>
    </div>
  )
}

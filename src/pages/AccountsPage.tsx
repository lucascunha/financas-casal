import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AccountCard } from '@/components/common/AccountCard'
import { AccountFilters } from '@/components/common/AccountFilters'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { AccountForm } from '@/components/forms/AccountForm'
import { UpdateBalanceForm } from '@/components/forms/UpdateBalanceForm'
import { useAppStore } from '@/store/useAppStore'
import { useFilteredAccounts } from '@/hooks/useFilteredAccounts'
import { generateId } from '@/utils/generateId'
import type { AccountType, AccountWithMetrics } from '@/types'

type ModalState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; account: AccountWithMetrics }
  | { type: 'updateBalance'; account: AccountWithMetrics }

export function AccountsPage() {
  const accounts = useFilteredAccounts()
  const saveAccount = useAppStore((s) => s.saveAccount)
  const deleteAccount = useAppStore((s) => s.deleteAccount)
  const updateBalance = useAppStore((s) => s.updateBalance)

  const [modal, setModal] = useState<ModalState>({ type: 'none' })

  function handleSave(values: {
    institution: string
    accountName: string
    owner: string
    accountType: string
    objective?: string
    balance: number
    cdiPercentage: number
    notes?: string
  }) {
    const now = new Date().toISOString()
    const typed = { ...values, accountType: values.accountType as AccountType }

    if (modal.type === 'edit') {
      saveAccount({ ...modal.account, ...typed, updatedAt: now })
    } else {
      saveAccount({ ...typed, id: generateId(), updatedAt: now, createdAt: now })
    }
    setModal({ type: 'none' })
  }

  function handleUpdateBalance(id: string, newBalance: number) {
    updateBalance(id, newBalance)
    setModal({ type: 'none' })
  }

  function handleDelete(id: string) {
    if (confirm('Tem certeza que deseja excluir esta conta?')) {
      deleteAccount(id)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contas</h1>
          <p className="text-gray-500 text-sm mt-1">
            {accounts.length} conta{accounts.length !== 1 ? 's' : ''} encontrada
            {accounts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={16} />
          Nova Conta
        </Button>
      </div>

      <AccountFilters />

      {/* Lista de contas */}
      {accounts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">Nenhuma conta cadastrada</p>
          <p className="text-sm mt-1">
            Clique em "Nova Conta" para começar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onEdit={() => setModal({ type: 'edit', account })}
              onUpdateBalance={() => setModal({ type: 'updateBalance', account })}
              onDelete={() => handleDelete(account.id)}
            />
          ))}
        </div>
      )}

      {/* Modal: Criar/Editar conta */}
      <Modal
        open={modal.type === 'create' || modal.type === 'edit'}
        onClose={() => setModal({ type: 'none' })}
        title={modal.type === 'edit' ? 'Editar Conta' : 'Nova Conta'}
        size="lg"
      >
        <AccountForm
          defaultValues={modal.type === 'edit' ? modal.account : undefined}
          onSubmit={handleSave}
          onCancel={() => setModal({ type: 'none' })}
        />
      </Modal>

      {/* Modal: Atualizar saldo */}
      <Modal
        open={modal.type === 'updateBalance'}
        onClose={() => setModal({ type: 'none' })}
        title={
          modal.type === 'updateBalance'
            ? `Atualizar Saldo — ${modal.account.accountName}`
            : 'Atualizar Saldo'
        }
        size="sm"
      >
        {modal.type === 'updateBalance' && (
          <UpdateBalanceForm
            currentBalance={modal.account.balance}
            onSubmit={(newBalance) => handleUpdateBalance(modal.account.id, newBalance)}
            onCancel={() => setModal({ type: 'none' })}
          />
        )}
      </Modal>
    </div>
  )
}

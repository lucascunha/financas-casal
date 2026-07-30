import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/common/Input'
import { Select } from '@/components/common/Select'
import { Textarea } from '@/components/common/Textarea'
import { Button } from '@/components/common/Button'
import type { Account, AccountType } from '@/types'

const ACCOUNT_TYPES: AccountType[] = [
  'Conta Corrente',
  'Conta Remunerada',
  'Caixinha',
  'CDB',
  'Tesouro Direto',
  'Fundo',
  'Outro',
]

const OBJECTIVES = [
  'Reserva de Emergência',
  'Casa',
  'Viagem',
  'Investimentos',
  'Aposentadoria',
]

const INSTITUTIONS = [
  'Nubank', 'PicPay', 'Mercado Pago', 'Itaú', 'Santander',
  'Banco do Brasil', 'Caixa', 'Inter', 'XP', 'BTG', 'Sofisa', 'C6',
]

const schema = z.object({
  institution: z.string().min(1, 'Informe a instituição'),
  accountName: z.string().min(1, 'Informe o nome da conta'),
  owner: z.string().min(1, 'Informe o titular'),
  accountType: z.string().min(1, 'Selecione o tipo'),
  objective: z.string().optional(),
  balance: z.number({ error: 'Informe um valor' }).min(0, 'Saldo não pode ser negativo'),
  cdiPercentage: z
    .number({ error: 'Informe um valor' })
    .min(0, 'Percentual do CDI não pode ser negativo')
    .max(500, 'Percentual muito alto'),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface AccountFormProps {
  defaultValues?: Partial<Account>
  onSubmit: (values: FormValues) => void
  onCancel: () => void
  isSubmitting?: boolean
}

export function AccountForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: AccountFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      institution: defaultValues?.institution ?? '',
      accountName: defaultValues?.accountName ?? '',
      owner: defaultValues?.owner ?? '',
      accountType: defaultValues?.accountType ?? '',
      objective: defaultValues?.objective ?? '',
      balance: defaultValues?.balance ?? 0,
      cdiPercentage: defaultValues?.cdiPercentage ?? 100,
      notes: defaultValues?.notes ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Instituição com datalist (autocomplete nativo) */}
        <div className="flex flex-col gap-1">
          <label htmlFor="institution" className="text-sm font-medium text-gray-700">
            Instituição
          </label>
          <input
            id="institution"
            list="institutions-list"
            className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Nubank"
            {...register('institution')}
          />
          <datalist id="institutions-list">
            {INSTITUTIONS.map((inst) => (
              <option key={inst} value={inst} />
            ))}
          </datalist>
          {errors.institution && (
            <p className="text-xs text-red-600">{errors.institution.message}</p>
          )}
        </div>

        <Input
          label="Nome da Conta"
          placeholder="Ex: Nubank Reserva"
          error={errors.accountName?.message}
          {...register('accountName')}
        />

        <Input
          label="Titular"
          placeholder="Ex: Lucas"
          error={errors.owner?.message}
          {...register('owner')}
        />

        <Select
          label="Tipo"
          placeholder="Selecione..."
          options={ACCOUNT_TYPES.map((t) => ({ value: t, label: t }))}
          error={errors.accountType?.message}
          {...register('accountType')}
        />

        {/* Objetivo com datalist */}
        <div className="flex flex-col gap-1">
          <label htmlFor="objective" className="text-sm font-medium text-gray-700">
            Objetivo <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <input
            id="objective"
            list="objectives-list"
            className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Reserva de Emergência"
            {...register('objective')}
          />
          <datalist id="objectives-list">
            {OBJECTIVES.map((obj) => (
              <option key={obj} value={obj} />
            ))}
          </datalist>
        </div>

        <Input
          label="Saldo Atual (R$)"
          type="number"
          step="0.01"
          placeholder="0,00"
          error={errors.balance?.message}
          {...register('balance', { valueAsNumber: true })}
        />

        <Input
          label="% do CDI"
          type="number"
          step="0.1"
          placeholder="100"
          hint="Ex: 110 para 110% do CDI"
          error={errors.cdiPercentage?.message}
          {...register('cdiPercentage', { valueAsNumber: true })}
        />
      </div>

      <Textarea
        label="Observações (opcional)"
        placeholder="Informações adicionais sobre esta conta..."
        {...register('notes')}
      />

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar Conta'}
        </Button>
      </div>
    </form>
  )
}

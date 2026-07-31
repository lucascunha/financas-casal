import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/common/Input'
import { Select } from '@/components/common/Select'
import { Textarea } from '@/components/common/Textarea'
import { Button } from '@/components/common/Button'
import type { Investment, InvestmentType } from '@/types'

const INVESTMENT_TYPES: InvestmentType[] = [
  'Saldo Disponível',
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

const schema = z.object({
  name: z.string().min(1, 'Informe o nome da aplicação'),
  investmentType: z.string().min(1, 'Selecione o tipo'),
  objective: z.string().optional(),
  balance: z.number({ error: 'Informe um valor' }).min(0, 'Saldo não pode ser negativo'),
  cdiPercentage: z
    .number({ error: 'Informe um valor' })
    .min(0, 'Percentual do CDI não pode ser negativo')
    .max(500, 'Percentual muito alto'),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface InvestmentFormProps {
  defaultValues?: Partial<Investment>
  onSubmit: (values: FormValues) => void
  onCancel: () => void
  isSubmitting?: boolean
}

export function InvestmentForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: InvestmentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      investmentType: defaultValues?.investmentType ?? '',
      objective: defaultValues?.objective ?? '',
      balance: defaultValues?.balance ?? 0,
      cdiPercentage: defaultValues?.cdiPercentage ?? 100,
      notes: defaultValues?.notes ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Nome da Aplicação"
          placeholder="Ex: Nubank Reserva"
          error={errors.name?.message}
          {...register('name')}
        />

        <Select
          label="Tipo"
          placeholder="Selecione..."
          options={INVESTMENT_TYPES.map((t) => ({ value: t, label: t }))}
          error={errors.investmentType?.message}
          {...register('investmentType')}
        />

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
        placeholder="Informações adicionais sobre esta aplicação..."
        {...register('notes')}
      />

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar Aplicação'}
        </Button>
      </div>
    </form>
  )
}

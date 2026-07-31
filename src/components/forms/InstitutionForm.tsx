import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import type { Institution } from '@/types'

const KNOWN_INSTITUTIONS = [
  'Nubank', 'PicPay', 'Mercado Pago', 'Itaú', 'Santander',
  'Banco do Brasil', 'Caixa', 'Inter', 'XP', 'BTG', 'Sofisa', 'C6',
]

const schema = z.object({
  name: z.string().min(1, 'Informe o nome da instituição'),
  owner: z.string().min(1, 'Informe o titular'),
})

type FormValues = z.infer<typeof schema>

interface InstitutionFormProps {
  defaultValues?: Partial<Institution>
  onSubmit: (values: FormValues) => void
  onCancel: () => void
  isSubmitting?: boolean
}

export function InstitutionForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: InstitutionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      owner: defaultValues?.owner ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-medium text-gray-700">
            Instituição
          </label>
          <input
            id="name"
            list="institutions-list"
            className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Nubank"
            {...register('name')}
          />
          <datalist id="institutions-list">
            {KNOWN_INSTITUTIONS.map((inst) => (
              <option key={inst} value={inst} />
            ))}
          </datalist>
          {errors.name && (
            <p className="text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <Input
          label="Titular"
          placeholder="Ex: Lucas"
          error={errors.owner?.message}
          {...register('owner')}
        />
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar Instituição'}
        </Button>
      </div>
    </form>
  )
}

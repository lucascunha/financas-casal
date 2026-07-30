import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'

const schema = z.object({
  balance: z.number({ error: 'Informe um valor' }).min(0, 'Saldo não pode ser negativo'),
})

type FormValues = z.infer<typeof schema>

interface UpdateBalanceFormProps {
  currentBalance: number
  onSubmit: (newBalance: number) => void
  onCancel: () => void
}

export function UpdateBalanceForm({
  currentBalance,
  onSubmit,
  onCancel,
}: UpdateBalanceFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { balance: currentBalance },
  })

  return (
    <form
      onSubmit={handleSubmit((v) => onSubmit(v.balance))}
      className="flex flex-col gap-4"
    >
      <Input
        label="Novo Saldo (R$)"
        type="number"
        step="0.01"
        autoFocus
        error={errors.balance?.message}
        {...register('balance', { valueAsNumber: true })}
      />

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Atualizar</Button>
      </div>
    </form>
  )
}

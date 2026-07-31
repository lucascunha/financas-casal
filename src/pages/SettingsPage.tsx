import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { useAppStore } from '@/store/useAppStore'
import { formatAnnualRate } from '@/utils/formatters'

const schema = z.object({
  cdiAnnualRate: z
    .number({ error: 'Informe um valor' })
    .min(0, 'CDI não pode ser negativo')
    .max(100, 'CDI muito alto'),
})

type FormValues = z.infer<typeof schema>

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cdiAnnualRate: settings.cdiAnnualRate },
  })

  const currentCdi = watch('cdiAnnualRate')

  async function onSubmit(values: FormValues) {
    await updateSettings(values)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 text-sm mt-1">
          Parâmetros gerais da aplicação
        </p>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-gray-900 mb-4">Taxa CDI</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="CDI anual (%)"
            type="number"
            step="0.01"
            hint="Informe a taxa CDI anual atual. Exemplo: 15 para 15% ao ano."
            error={errors.cdiAnnualRate?.message}
            {...register('cdiAnnualRate', { valueAsNumber: true })}
          />

          {/* Preview do impacto */}
          <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
            <p className="font-medium mb-2">Exemplos com CDI de {currentCdi}%:</p>
            <ul className="space-y-1 text-blue-700">
              {[90, 100, 110, 120].map((pct) => {
                const annualRate = (currentCdi / 100) * (pct / 100)
                return (
                  <li key={pct}>
                    {pct}% do CDI → {formatAnnualRate(annualRate)}
                  </li>
                )
              })}
            </ul>
          </div>

          <Button type="submit">Salvar</Button>

          {saved && (
            <p className="text-sm text-green-600 text-center">
              Configurações salvas. Todos os cálculos foram atualizados.
            </p>
          )}
        </form>
      </Card>
    </div>
  )
}

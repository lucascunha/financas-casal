// Centraliza toda formatação de exibição — moeda, percentual, datas.
// Se precisar mudar locale ou formato, muda aqui.

const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
})

const PERCENT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const DATETIME_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatCurrency(value: number): string {
  return BRL.format(value)
}

export function formatPercent(value: number, suffix = '%'): string {
  return `${PERCENT.format(value)}${suffix}`
}

export function formatDate(isoString: string): string {
  return DATE_FORMAT.format(new Date(isoString))
}

export function formatDateTime(isoString: string): string {
  return DATETIME_FORMAT.format(new Date(isoString))
}

export function formatAnnualRate(rate: number): string {
  return `${PERCENT.format(rate * 100)}% a.a.`
}

export function formatMonthlyRate(rate: number): string {
  return `${PERCENT.format(rate * 100)}% a.m.`
}

import type { CategoryId } from './categories'
import type { InstalmentRule } from './fields'
import type { Carat, Metal, Prices, YearType } from './zakat'

export interface SavedLot { carat: Carat; unit: 'bhori' | 'gram'; bhori: number; ana: number; gram: number }

/** Everything the user entered, so a saved calculation can be opened and changed later */
export interface CalculationInput {
  picked: CategoryId[]
  amounts: Record<string, number>
  lots: Record<Metal, SavedLot[]>
  prices: Prices
  yearType: YearType
  instalments: InstalmentRule
  yearComplete: boolean
}
export interface Totals { wealth: number; debts: number; net: number; zakat: number }
export interface CalculationRecord { id: string; date: string; hijriYear: number; input: CalculationInput; totals: Totals }
export interface PaymentRecord { id: string; date: string; hijriYear: number; amount: number; recipient: string }

export const byDate = (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date)
export const paidIn = (payments: PaymentRecord[]) => payments.reduce((sum, p) => sum + p.amount, 0)

/** One Hijri year. What is due comes from the latest calculation of that year. */
export function yearSummary(year: number, calculations: CalculationRecord[], payments: PaymentRecord[]) {
  const latest = calculations.filter((c) => c.hijriYear === year).sort(byDate).at(-1)
  const due = latest?.totals.zakat ?? 0
  const paid = paidIn(payments.filter((p) => p.hijriYear === year))
  return { year, latest, due, paid, remaining: Math.max(0, due - paid) }
}

export const yearsOf = (calculations: CalculationRecord[], payments: PaymentRecord[]) =>
  [...new Set([...calculations, ...payments].map((r) => r.hijriYear))].sort((a, b) => b - a)

/** Quotes a cell, and stops spreadsheet programs from running text that looks like a formula. */
export function csvCell(value: string | number) {
  if (typeof value === 'number') return String(value)
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function toCsv(header: string[], rows: (string | number)[][]) {
  // The mark at the start tells Excel that the file is UTF-8, so Bangla shows correctly.
  return '\uFEFF' + [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

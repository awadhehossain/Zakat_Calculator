import { expect, it } from 'vitest'
import { csvCell, toCsv, yearsOf, yearSummary, type CalculationRecord, type PaymentRecord } from './records'

const calc = (date: string, hijriYear: number, zakat: number) => ({ id: date, date, hijriYear, totals: { wealth: 0, debts: 0, net: 0, zakat } }) as CalculationRecord
const pay = (hijriYear: number, amount: number): PaymentRecord => ({ id: `${amount}`, date: '2026-01-01', hijriYear, amount, recipient: '' })

it('sums a year from its latest calculation and all its payments', () => {
  const calculations = [calc('2026-03-02', 1447, 12_000), calc('2026-03-01', 1447, 9_000), calc('2025-03-01', 1446, 5_000)]
  const payments = [pay(1447, 5_000), pay(1447, 2_500), pay(1446, 5_000)]
  expect(yearSummary(1447, calculations, payments)).toMatchObject({ due: 12_000, paid: 7_500, remaining: 4_500 })
  expect(yearSummary(1446, calculations, payments)).toMatchObject({ remaining: 0 })
  expect(yearsOf(calculations, payments)).toEqual([1447, 1446])
})
it('never shows a negative remainder', () => expect(yearSummary(1447, [calc('2026-03-02', 1447, 100)], [pay(1447, 500)]).remaining).toBe(0))
it('makes safe CSV', () => {
  expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)")
  expect(csvCell('a, "b"')).toBe('"a, ""b"""')
  expect(csvCell(-5)).toBe('-5')
  expect(toCsv(['ক'], [['খ', 1]])).toBe('\uFEFFক\r\nখ,1')
})

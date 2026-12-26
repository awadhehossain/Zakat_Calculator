import { describe, expect, it } from 'vitest'
import { DEFAULT_PRICES } from '../config/prices'
import { calculateZakat, nisabValue, toBhori, type Lot, type Prices, type ZakatInput } from './zakat'

// Fixed here, so a later change of the default prices never breaks the rules' tests.
const prices: Prices = {
  date: '2026-12-24', nisabDate: '2026-12-19', silverNisab: 2_620, resale: 0.83,
  gold: { k22: 202_079, k21: 192_981, k18: 165_804, trad: 135_127 },
  silver: { k22: 3_208, k21: 3_091, k18: 2_624, trad: 1_983 },
}
const run = (input: Omit<ZakatInput, 'prices'>) => calculateZakat({ prices, ...input })
const g22 = (bhori: number): Lot[] => [{ carat: 'k22', bhori }]

describe('the agreed examples', () => {
  it('nisab is 1,37,550', () => expect(nisabValue(prices)).toBe(137_550))
  it('cash 5,00,000 gives 12,500', () => expect(run({ assets: { cash: 500_000 } }).zakat).toBe(12_500))
  it('cash 1,00,000 gives nothing', () => expect(run({ assets: { cash: 100_000 } }).zakat).toBe(0))
  it('7 bhori of gold alone gives nothing', () => expect(run({ gold: g22(7) }).zakat).toBe(0))
  it('7.5 bhori of gold alone gives 31,449', () => expect(run({ gold: g22(7.5) }).zakat).toBe(31_449))
  it('3 bhori, money 4,75,000 and debts 96,000 give 22,054', () =>
    expect(run({ gold: g22(3), assets: { cash: 475_000 }, debts: { loans: 96_000 } }).zakat).toBe(22_054))
})

describe('nisab', () => {
  it('is due exactly at the nisab and not one taka below it', () => {
    expect(run({ assets: { cash: 137_550 } }).zakat).toBe(3_439)
    expect(run({ assets: { cash: 137_549 } }).zakat).toBe(0)
  })
  it('treats 87.48 g of gold as 7.5 bhori', () => {
    expect(run({ gold: g22(toBhori({ gram: 87.48 })) }).nisab.met).toBe(true)
    expect(run({ gold: g22(toBhori({ gram: 87.47 })) }).nisab.met).toBe(false)
  })
  it('measures silver alone by weight', () => {
    expect(run({ silver: g22(52) }).zakat).toBe(0)
    expect(run({ silver: g22(52.5) }).nisab).toMatchObject({ basis: 'silver', met: true })
  })
  it('uses the silver value once any cash is added to gold', () => {
    const r = run({ gold: g22(3), assets: { cash: 1 } })
    expect(r.nisab.basis).toBe('value')
    expect(r.zakat).toBeGreaterThan(0)
  })
  it('uses the silver value for gold and silver together', () =>
    expect(run({ gold: g22(1), silver: g22(1) }).nisab).toMatchObject({ basis: 'value', met: true }))
  it('does not cancel the zakat on silver when a little cash is added', () => {
    const silver: Lot[] = [{ carat: 'trad', bhori: 60 }]
    expect(run({ silver }).zakat).toBeGreaterThan(0)
    expect(run({ silver, assets: { cash: 1_000 } }).zakat).toBeGreaterThan(0)
  })
})

describe('debts', () => {
  it('can bring wealth below the nisab', () =>
    expect(run({ assets: { cash: 200_000 }, debts: { loans: 100_000 } }).zakat).toBe(0))
  it('never make wealth or zakat negative', () =>
    expect(run({ assets: { cash: 100 }, debts: { loans: 5_000 } })).toMatchObject({ net: 0, zakat: 0 }))
  it('reduce the weight when only gold is owned', () => {
    const threeBhori = 3 * 202_079 * 0.83
    const r = run({ gold: g22(10), debts: { loans: threeBhori } })
    expect(r.nisab.have).toBeCloseTo(7)
    expect(r.zakat).toBe(0)
  })
})

describe('amounts', () => {
  it('adds lots of different carats', () => {
    const r = run({ gold: [{ carat: 'k22', bhori: 1 }, { carat: 'k18', bhori: 2 }] })
    expect(r.total).toBeCloseTo((202_079 + 2 * 165_804) * 0.83)
  })
  it('uses 2.577% for a solar year', () =>
    expect(run({ assets: { cash: 500_000 }, yearType: 'solar' }).zakat).toBe(12_885))
  it('converts ana and grams', () => {
    expect(toBhori({ bhori: 2, ana: 8 })).toBe(2.5)
    expect(toBhori({ gram: 11.664 })).toBe(1)
  })
  it('ignores broken numbers', () => {
    const r = run({ gold: g22(NaN), assets: { a: -5, b: Infinity, c: NaN }, debts: { d: -100 } })
    expect(r).toMatchObject({ total: 0, totalDebts: 0, net: 0, zakat: 0 })
  })
  it('gives nothing for nothing', () => expect(run({})).toMatchObject({ zakat: 0, metalOnly: false }))
})

it('ships usable default prices', () => {
  const all = [...Object.values(DEFAULT_PRICES.gold), ...Object.values(DEFAULT_PRICES.silver), DEFAULT_PRICES.silverNisab]
  for (const price of all) expect(price).toBeGreaterThan(0)
  expect(DEFAULT_PRICES.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
})

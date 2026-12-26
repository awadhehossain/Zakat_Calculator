import { useMemo } from 'react'
import { create } from 'zustand'
import { DEFAULT_PRICES } from '../config/prices'
import type { CategoryId } from '../lib/categories'
import { ASSET_FIELDS, debtFields, type InstalmentRule, type MoneyCategory } from '../lib/fields'
import type { CalculationInput, CalculationRecord, SavedLot } from '../lib/records'
import { hijri, today } from '../lib/dates'
import { calculateZakat, CARATS, toBhori, type Carat, type Metal, type Prices, type YearType, type ZakatResult } from '../lib/zakat'
import { useFlow } from './flow'

export interface LotInput extends SavedLot { key: number }

let nextKey = 0
const newLot = (carat: Carat = 'k22', unit: LotInput['unit'] = 'bhori'): LotInput => ({ key: nextKey++, carat, unit, bhori: 0, ana: 0, gram: 0 })

interface Calculation {
  /** Figures live in memory only. They are never written to the device or sent anywhere. */
  amounts: Record<string, number>
  lots: Record<Metal, LotInput[]>
  prices: Prices
  ownPrices: boolean
  yearType: YearType
  instalments: InstalmentRule
  /** The record this calculation was saved as or opened from */
  savedId: string | null
  /** Date of that record, so an edit does not move it to another day */
  savedDate: string | null
  /** True when something changed since the last save */
  changed: boolean
  setAmount: (id: string, value: number) => void
  addLot: (metal: Metal) => void
  editLot: (metal: Metal, key: number, change: Partial<LotInput>) => void
  removeLot: (metal: Metal, key: number) => void
  setPrices: (change: Partial<Prices>) => void
  resetPrices: () => void
  setYearType: (yearType: YearType) => void
  setInstalments: (instalments: InstalmentRule) => void
  open: (record: CalculationRecord) => void
  markSaved: (id: string, date: string) => void
  forgetSaved: () => void
  reset: () => void
}

/** Firestore may return the keys in another order, so the values are compared one by one. */
const samePrices = (a: Prices, b: Prices) =>
  a.silverNisab === b.silverNisab && a.resale === b.resale && CARATS.every((c) => a.gold[c] === b.gold[c] && a.silver[c] === b.silver[c])

const blank = () => ({
  amounts: {},
  lots: { gold: [newLot()], silver: [newLot()] },
  prices: DEFAULT_PRICES,
  ownPrices: false,
  yearType: 'lunar' as const,
  instalments: 'year' as const,
  savedId: null,
  savedDate: null,
  changed: false,
})

export const useCalculation = create<Calculation>()((set) => ({
  ...blank(),
  setAmount: (id, value) => set((s) => ({ changed: true, amounts: { ...s.amounts, [id]: value } })),
  addLot: (metal) =>
    set((s) => {
      const used = s.lots[metal].map((lot) => lot.carat)
      const lot = newLot(CARATS.find((c) => !used.includes(c)), s.lots[metal].at(-1)?.unit)
      return { changed: true, lots: { ...s.lots, [metal]: [...s.lots[metal], lot] } }
    }),
  editLot: (metal, key, change) =>
    set((s) => ({ changed: true, lots: { ...s.lots, [metal]: s.lots[metal].map((lot) => (lot.key === key ? { ...lot, ...change } : lot)) } })),
  removeLot: (metal, key) => set((s) => ({ changed: true, lots: { ...s.lots, [metal]: s.lots[metal].filter((lot) => lot.key !== key) } })),
  setPrices: (change) =>
    set((s) => {
      const prices = { ...s.prices, ...change }
      return { changed: true, prices, ownPrices: !samePrices(prices, DEFAULT_PRICES) }
    }),
  resetPrices: () => set({ changed: true, prices: DEFAULT_PRICES, ownPrices: false }),
  setYearType: (yearType) => set({ changed: true, yearType }),
  setInstalments: (instalments) => set({ changed: true, instalments }),
  open: ({ id, date, input }) => {
    const keyed = (lots: SavedLot[]) => (lots.length > 0 ? lots.map((lot) => ({ ...lot, key: nextKey++ })) : [newLot()])
    set({
      amounts: input.amounts,
      lots: { gold: keyed(input.lots.gold), silver: keyed(input.lots.silver) },
      prices: input.prices,
      ownPrices: samePrices(input.prices, DEFAULT_PRICES) === false,
      yearType: input.yearType,
      instalments: input.instalments,
      savedId: id,
      savedDate: date,
      changed: false,
    })
  },
  markSaved: (savedId, savedDate) => set({ savedId, savedDate, changed: false }),
  forgetSaved: () => set({ savedId: null, savedDate: null, changed: true }),
  reset: () => set(blank()),
}))

/** Only the unit in use counts, so switching units never adds the two together. */
export const lotWeight = (lot: LotInput) =>
  lot.unit === 'gram' ? toBhori({ gram: lot.gram }) : toBhori({ bhori: lot.bhori, ana: lot.ana })

type Entered = Pick<Calculation, 'amounts' | 'lots' | 'prices' | 'yearType' | 'instalments'>

/** Uses only what is chosen now. Figures of a category that was unchosen are left out. */
export function buildResult(picked: CategoryId[], s: Entered): ZakatResult {
  const take = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, s.amounts[id] ?? 0]))
  const lots = (metal: Metal) => (picked.includes(metal) ? s.lots[metal].map((lot) => ({ carat: lot.carat, bhori: lotWeight(lot) })) : [])
  const money = picked.filter((id): id is MoneyCategory => id !== 'gold' && id !== 'silver')
  return calculateZakat({
    gold: lots('gold'),
    silver: lots('silver'),
    assets: take(money.flatMap((id) => ASSET_FIELDS[id].map((f) => f.id))),
    debts: take(debtFields(s.instalments).map((f) => f.id)),
    prices: s.prices,
    yearType: s.yearType,
  })
}

export function useResult() {
  const picked = useFlow((s) => s.picked)
  const { amounts, lots, prices, yearType, instalments } = useCalculation()
  return useMemo(() => buildResult(picked, { amounts, lots, prices, yearType, instalments }), [picked, amounts, lots, prices, yearType, instalments])
}

export type ResultState = 'due' | 'notYet' | 'exempt' | 'below'
export function useResultState(result: ZakatResult): ResultState {
  const answers = useFlow((s) => s.answers)
  if (!result.nisab.met) return 'below'
  if (answers.adult === false) return 'exempt'
  return answers.year === false ? 'notYet' : 'due'
}

/** Taka entered so far in one category. */
export function categoryTotal(id: CategoryId, result: ZakatResult) {
  const lines = id === 'gold' || id === 'silver'
    ? result.metals.filter((line) => line.metal === id)
    : result.assets.filter((line) => ASSET_FIELDS[id].some((f) => f.id === line.id))
  return lines.reduce((sum, line) => sum + line.amount, 0)
}

/** The current calculation as a record. Only what is chosen and filled in is kept. */
export function toRecord(): Omit<CalculationRecord, 'id'> {
  const { picked, answers } = useFlow.getState()
  const s = useCalculation.getState()
  const result = buildResult(picked, s)
  const used = new Set([...result.assets, ...result.debts].map((line) => line.id))
  const bare = (metal: Metal) =>
    picked.includes(metal) ? s.lots[metal].filter((lot) => lotWeight(lot) > 0).map(({ carat, unit, bhori, ana, gram }) => ({ carat, unit, bhori, ana, gram })) : []
  const input: CalculationInput = {
    picked,
    amounts: Object.fromEntries(Object.entries(s.amounts).filter(([id]) => used.has(id))),
    lots: { gold: bare('gold'), silver: bare('silver') },
    prices: s.prices,
    yearType: s.yearType,
    instalments: s.instalments,
    yearComplete: answers.year !== false,
  }
  const date = s.savedDate ?? today()
  return {
    date,
    hijriYear: hijri(date).year,
    input,
    totals: { wealth: Math.round(result.total), debts: Math.round(result.totalDebts), net: Math.round(result.net), zakat: result.zakat },
  }
}

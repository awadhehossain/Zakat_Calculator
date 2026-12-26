import { useMemo } from 'react'
import { create } from 'zustand'
import { DEFAULT_PRICES } from '../config/prices'
import type { CategoryId } from '../lib/categories'
import { ASSET_FIELDS, debtFields, type InstalmentRule, type MoneyCategory } from '../lib/fields'
import { calculateZakat, CARATS, toBhori, type Carat, type Metal, type Prices, type YearType, type ZakatResult } from '../lib/zakat'
import { useFlow } from './flow'

export interface LotInput {
  key: number
  carat: Carat
  unit: 'bhori' | 'gram'
  bhori: number
  ana: number
  gram: number
}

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
  setAmount: (id: string, value: number) => void
  addLot: (metal: Metal) => void
  editLot: (metal: Metal, key: number, change: Partial<LotInput>) => void
  removeLot: (metal: Metal, key: number) => void
  setPrices: (change: Partial<Prices>) => void
  resetPrices: () => void
  setYearType: (yearType: YearType) => void
  setInstalments: (instalments: InstalmentRule) => void
  reset: () => void
}

const blank = () => ({
  amounts: {},
  lots: { gold: [newLot()], silver: [newLot()] },
  prices: DEFAULT_PRICES,
  ownPrices: false,
  yearType: 'lunar' as const,
  instalments: 'year' as const,
})

export const useCalculation = create<Calculation>()((set) => ({
  ...blank(),
  setAmount: (id, value) => set((s) => ({ amounts: { ...s.amounts, [id]: value } })),
  addLot: (metal) =>
    set((s) => {
      const used = s.lots[metal].map((lot) => lot.carat)
      const lot = newLot(CARATS.find((c) => !used.includes(c)), s.lots[metal].at(-1)?.unit)
      return { lots: { ...s.lots, [metal]: [...s.lots[metal], lot] } }
    }),
  editLot: (metal, key, change) =>
    set((s) => ({ lots: { ...s.lots, [metal]: s.lots[metal].map((lot) => (lot.key === key ? { ...lot, ...change } : lot)) } })),
  removeLot: (metal, key) => set((s) => ({ lots: { ...s.lots, [metal]: s.lots[metal].filter((lot) => lot.key !== key) } })),
  setPrices: (change) =>
    set((s) => {
      const prices = { ...s.prices, ...change }
      return { prices, ownPrices: JSON.stringify(prices) !== JSON.stringify(DEFAULT_PRICES) }
    }),
  resetPrices: () => set({ prices: DEFAULT_PRICES, ownPrices: false }),
  setYearType: (yearType) => set({ yearType }),
  setInstalments: (instalments) => set({ instalments }),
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

/** Taka entered so far in one category. */
export function categoryTotal(id: CategoryId, result: ZakatResult) {
  const lines = id === 'gold' || id === 'silver'
    ? result.metals.filter((line) => line.metal === id)
    : result.assets.filter((line) => ASSET_FIELDS[id].some((f) => f.id === line.id))
  return lines.reduce((sum, line) => sum + line.amount, 0)
}

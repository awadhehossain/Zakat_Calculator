/**
 * Zakat rules, Hanafi school. Pure functions only: no React, no storage, no dates.
 * Amounts are in taka and weights are in bhori.
 */
export const GRAMS_PER_BHORI = 11.664
export const ANA_PER_BHORI = 16
export const GOLD_NISAB = 7.5
export const SILVER_NISAB = 52.5
export const RATES = { lunar: 0.025, solar: 0.02577 } as const

export const CARATS = ['k22', 'k21', 'k18', 'trad'] as const
export type Carat = (typeof CARATS)[number]
export type Metal = 'gold' | 'silver'
export type YearType = keyof typeof RATES

export interface Prices {
  date: string
  nisabDate: string
  gold: Record<Carat, number>
  silver: Record<Carat, number>
  silverNisab: number
  resale: number
}

export interface Lot {
  carat: Carat
  bhori: number
}

export interface Line {
  id: string
  amount: number
}

export interface MetalLine extends Line, Lot {
  metal: Metal
}

export interface ZakatInput {
  gold?: Lot[]
  silver?: Lot[]
  /** Everything except gold and silver, already in taka */
  assets?: Record<string, number>
  debts?: Record<string, number>
  prices: Prices
  yearType?: YearType
}

export interface ZakatResult {
  metals: MetalLine[]
  assets: Line[]
  debts: Line[]
  total: number
  totalDebts: number
  net: number
  /** What the wealth is measured against. Gold and silver are compared by weight, in bhori. */
  nisab: { basis: 'value' | Metal; have: number; need: number; met: boolean }
  /** Only gold, or only silver, and nothing else */
  metalOnly: boolean
  rate: number
  /** Whole taka. Zero below the nisab. */
  zakat: number
}

/** Anything that is not a real positive number counts as nothing. */
const clean = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n > 0 ? n : 0)
const sum = (lines: { amount: number }[]) => lines.reduce((total, line) => total + line.amount, 0)
/** Lets 87.48 g equal exactly 7.5 bhori in spite of floating point. */
const reaches = (have: number, need: number) => need > 0 && have >= need - 1e-9

export const nisabValue = (prices: Prices) => SILVER_NISAB * clean(prices.silverNisab)

export function toBhori(weight: { bhori?: number; ana?: number; gram?: number }) {
  return clean(weight.bhori) + clean(weight.ana) / ANA_PER_BHORI + clean(weight.gram) / GRAMS_PER_BHORI
}

const toLines = (values: Record<string, number> = {}): Line[] =>
  Object.entries(values)
    .map(([id, amount]) => ({ id, amount: clean(amount) }))
    .filter((line) => line.amount > 0)

export function calculateZakat({ gold = [], silver = [], assets: owned, debts: owed, prices, yearType = 'lunar' }: ZakatInput): ZakatResult {
  const price = (metal: Metal, lots: Lot[]): MetalLine[] =>
    lots
      .map(({ carat, bhori }, i) => ({
        id: `${metal}-${i}`, metal, carat, bhori: clean(bhori),
        amount: clean(bhori) * clean(prices[metal][carat]) * clean(prices.resale),
      }))
      .filter((line) => line.bhori > 0)

  const goldLines = price('gold', gold)
  const silverLines = price('silver', silver)
  const metals = [...goldLines, ...silverLines]
  const assets = toLines(owned)
  const debts = toLines(owed)
  const total = sum(metals) + sum(assets)
  const totalDebts = sum(debts)
  const net = Math.max(0, total - totalDebts)

  // Debts are set against other wealth first. Only what is left over reduces the metal itself.
  const weightLeft = (lines: MetalLine[]) => {
    const value = sum(lines)
    const weight = lines.reduce((all, line) => all + line.bhori, 0)
    if (value <= 0) return totalDebts > 0 ? 0 : weight
    const uncovered = Math.max(0, totalDebts - (total - value))
    return weight * Math.max(0, 1 - uncovered / value)
  }
  const goldLeft = weightLeft(goldLines)
  const silverLeft = weightLeft(silverLines)

  const onlyGold = goldLines.length > 0 && silverLines.length === 0 && assets.length === 0
  const onlySilver = silverLines.length > 0 && goldLines.length === 0 && assets.length === 0

  let nisab: ZakatResult['nisab']
  if (onlyGold) {
    nisab = { basis: 'gold', have: goldLeft, need: GOLD_NISAB, met: reaches(goldLeft, GOLD_NISAB) }
  } else if (onlySilver) {
    nisab = { basis: 'silver', have: silverLeft, need: SILVER_NISAB, met: reaches(silverLeft, SILVER_NISAB) }
  } else {
    const need = nisabValue(prices)
    nisab = { basis: 'value', have: net, need, met: reaches(net, need) }
    // A metal that reaches its own nisab stays zakatable when a little cash is added to it.
    if (!nisab.met && reaches(goldLeft, GOLD_NISAB)) nisab = { basis: 'gold', have: goldLeft, need: GOLD_NISAB, met: true }
    if (!nisab.met && reaches(silverLeft, SILVER_NISAB)) nisab = { basis: 'silver', have: silverLeft, need: SILVER_NISAB, met: true }
  }

  const rate = RATES[yearType]
  return {
    metals, assets, debts, total, totalDebts, net, nisab, rate,
    metalOnly: onlyGold || onlySilver,
    zakat: nisab.met ? Math.round(net * rate) : 0,
  }
}

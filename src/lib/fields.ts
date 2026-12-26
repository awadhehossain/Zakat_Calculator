import type { CategoryId } from './categories'

export const SOURCES = {
  foundation: 'https://islamicfoundation.dhaka.gov.bd/pages/static-pages/6995aa6b35ce18e1c07923b5',
  alkawsar: 'https://www.alkawsar.com/bn/article/3570/',
  fiqhAcademy: 'https://iifa-aifi.org/en/32294.html',
  assunnah: 'https://assunnahfoundation.org/zakat-calculator',
} as const
export type SourceId = keyof typeof SOURCES

export interface Field {
  id: string
  source: SourceId
  /** Scholars differ on this one */
  differ?: true
}

export type MoneyCategory = Exclude<CategoryId, 'gold' | 'silver'>

export const ASSET_FIELDS: Record<MoneyCategory, Field[]> = {
  cash: [
    { id: 'inHand', source: 'foundation' },
    { id: 'wallets', source: 'foundation' },
    { id: 'foreign', source: 'foundation' },
  ],
  bank: [
    { id: 'accounts', source: 'foundation' },
    { id: 'dps', source: 'foundation' },
    { id: 'fdr', source: 'foundation' },
  ],
  certificates: [
    { id: 'savingsCertificates', source: 'alkawsar' },
    { id: 'bonds', source: 'foundation' },
  ],
  funds: [
    { id: 'providentFund', source: 'foundation' },
    { id: 'insurance', source: 'foundation' },
  ],
  lent: [
    { id: 'loansGiven', source: 'alkawsar' },
    { id: 'deposits', source: 'foundation' },
  ],
  business: [
    { id: 'businessCash', source: 'foundation' },
    { id: 'stock', source: 'alkawsar' },
    { id: 'rawMaterials', source: 'foundation' },
    { id: 'customerDues', source: 'foundation' },
  ],
  shares: [
    { id: 'tradingShares', source: 'foundation' },
    { id: 'dividendShares', source: 'fiqhAcademy', differ: true },
  ],
  property: [
    { id: 'land', source: 'foundation' },
    { id: 'otherResale', source: 'alkawsar' },
  ],
}

export type InstalmentRule = 'now' | 'year'

/** Only one of the two instalment fields is used, depending on the user's setting. */
export const debtFields = (rule: InstalmentRule): Field[] => [
  { id: 'personalLoans', source: 'foundation' },
  { id: 'bills', source: 'foundation' },
  { id: 'salaries', source: 'foundation' },
  { id: 'supplierCredit', source: 'foundation' },
  { id: rule === 'now' ? 'instalmentsNow' : 'instalmentsYear', source: 'assunnah', differ: true },
  { id: 'depositsHeld', source: 'foundation' },
  { id: 'pastZakat', source: 'foundation' },
  { id: 'mahr', source: 'alkawsar' },
]

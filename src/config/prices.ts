import type { Prices } from '../lib/zakat'

/** Default prices in taka per bhori. The user can change every one of them in the app. */
export const DEFAULT_PRICES: Prices = {
  /** BAJUS market list */
  date: '2026-12-24',
  gold: { k22: 202_079, k21: 192_981, k18: 165_804, trad: 135_127 },
  silver: { k22: 3_208, k21: 3_091, k18: 2_624, trad: 1_983 },
  /** Silver price used for the nisab, as published by As-Sunnah Foundation */
  nisabDate: '2026-12-19',
  silverNisab: 2_620,
  /** Part of the market price a jeweller pays back */
  resale: 0.83,
}

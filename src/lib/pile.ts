const LOW = 4 // 10 thousand taka
const HIGH = 7 // 1 crore taka

/**
 * How big a pile looks, from 0 to 1. It grows with the logarithm of the amount and then stops,
 * so one lakh and one crore can stand side by side. Moves in steps, so typing does not rebuild it on every key.
 */
export function pileSize(amount: number) {
  if (!(amount > 0)) return 0
  const size = (Math.log10(amount) - LOW) / (HIGH - LOW)
  return Math.round(Math.min(1, Math.max(0, size)) * 6) / 6
}

export const MAX_STONES = 9
/** Debts are shown as grey stones: one for a small debt, nine for a very large one. */
export const stoneCount = (debts: number) => (debts > 0 ? 1 + Math.round(pileSize(debts) * (MAX_STONES - 1)) : 0)

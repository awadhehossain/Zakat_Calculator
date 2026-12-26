import { expect, it } from 'vitest'
import { MAX_STONES, pileSize, stoneCount } from './pile'

it('grows with the amount and stays between 0 and 1', () => {
  const sizes = [0, 500, 10_000, 100_000, 1_000_000, 10_000_000, 1e12].map(pileSize)
  expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
  expect(sizes[0]).toBe(0)
  expect(sizes.at(-1)).toBe(1)
  expect(pileSize(100_000)).toBeGreaterThan(0)
  expect(pileSize(100_000)).toBeLessThan(pileSize(1_000_000))
})

it('shows stones only when there are debts', () => {
  expect(stoneCount(0)).toBe(0)
  expect(stoneCount(100)).toBe(1)
  expect(stoneCount(1e12)).toBe(MAX_STONES)
})

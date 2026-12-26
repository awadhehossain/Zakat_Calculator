import { describe, expect, it } from 'vitest'
import { formatNumber, formatTaka, parseNumber, spellAmount, tidyNumber } from './number'

describe('reading numbers', () => {
  it.each([
    ['5,00,000', 500_000], ['৫,০০,০০০', 500_000], ['৳ ৫০০০০০', 500_000], ['৫0', 50],
    ['7.5', 7.5], ['৭.৫', 7.5], ['1.2.3', 1.23], ['', 0], ['.', 0], ['abc', 0], ['0', 0], [',,,', 0],
  ])('%s is %d', (text, value) => expect(parseNumber(text)).toBe(value))

  it('is never negative, NaN or endless', () => {
    for (const text of ['-5', '-', 'NaN', 'Infinity', '1e999', '9'.repeat(400)]) {
      const value = parseNumber(text)
      expect(Number.isFinite(value) && value >= 0, text).toBe(true)
    }
  })
  it('keeps a half typed decimal', () => expect(tidyNumber('7.')).toBe('7.'))
})

describe('writing numbers', () => {
  it('uses Indian grouping and the right digits', () => {
    expect(formatNumber(1_234_567, 'en')).toBe('12,34,567')
    expect(formatTaka(500_000, 'bn')).toBe('৳৫,০০,০০০')
  })
  it('reads back what it writes', () => {
    for (const lang of ['bn', 'en']) expect(parseNumber(formatNumber(98_76_543.25, lang, 2))).toBe(98_76_543.25)
  })
  it('spells large amounts', () => {
    expect(spellAmount(520_300, 'en')).toBe('5 lakh 20 thousand 300')
    expect(spellAmount(12_000_000, 'bn')).toBe('১ কোটি ২০ লাখ')
  })
})

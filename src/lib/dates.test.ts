import { expect, it } from 'vitest'
import { formatHijri, hijri, isDate, nextHijriYear, today } from './dates'

it('writes today in the local time zone', () => expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05'))
it('knows real dates', () => {
  expect(['2026-12-26', '2024-02-29'].every(isDate)).toBe(true)
  expect(['2026-02-30', '26-12-2026', '', 'abc', '2026-13-01'].some(isDate)).toBe(false)
})
it('converts to the Hijri calendar', () => {
  // 1 Muharram 1446 was 7 July 2024 in the Umm al-Qura calendar
  expect(hijri('2024-07-07')).toEqual({ year: 1446, month: 1, day: 1 })
  expect(formatHijri('2024-07-07', 'en')).toBe('1 Muharram 1446')
  expect(formatHijri('2024-07-07', 'bn')).toBe('১ মুহাররম ১৪৪৬')
})
it('finds the same Hijri day of the next year, from any day', () => {
  for (let i = 0; i < 800; i++) {
    const iso = new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)
    const [a, b] = [hijri(iso), hijri(nextHijriYear(iso))]
    expect([b.year, b.month], iso).toEqual([a.year + 1, a.month])
    expect(a.day - b.day, iso).toBeGreaterThanOrEqual(0)
    expect(a.day - b.day, iso).toBeLessThanOrEqual(1)
  }
})

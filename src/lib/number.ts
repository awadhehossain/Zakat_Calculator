const digits = '০১২৩৪৫৬৭৮৯'
const toAscii = (text: string) => text.replace(/[০-৯]/g, (d) => String(digits.indexOf(d)))

/** Keeps only what can belong to a positive number: digits in either script, commas and one dot. */
export function tidyNumber(text: string) {
  const kept = text.replace(/[^0-9০-৯.,]/g, '')
  const dot = kept.indexOf('.')
  const whole = dot < 0 ? kept : kept.slice(0, dot)
  const rest = dot < 0 ? '' : '.' + kept.slice(dot + 1).replace(/[.,]/g, '').slice(0, 4)
  let count = 0
  return whole.replace(/[0-9০-৯]/g, (d) => (++count <= 11 ? d : '')) + rest
}

/** Reads "5,00,000", "৫,০০,০০০" or "৳ 500000". Never NaN, never negative. */
export function parseNumber(text: string) {
  const value = Number(toAscii(tidyNumber(text)).replace(/,/g, ''))
  return Number.isFinite(value) && value > 0 ? value : 0
}

const locale = (lang: string) => (lang === 'bn' ? 'bn-BD' : 'en-IN')

/** Writes a number in the digits of the current language, with Indian grouping. */
export const formatNumber = (value: number, lang: string, decimals = 0) =>
  new Intl.NumberFormat(locale(lang), { maximumFractionDigits: decimals }).format(value)

export const formatTaka = (value: number, lang: string) => `৳${formatNumber(value, lang)}`

export const formatDate = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))

const UNITS = [
  [10_000_000, 'কোটি', 'crore'],
  [100_000, 'লাখ', 'lakh'],
  [1_000, 'হাজার', 'thousand'],
] as const

/** 5,20,300 becomes "5 lakh 20 thousand 300", so a missing zero is easy to notice. */
export function spellAmount(value: number, lang: string) {
  let left = Math.floor(value)
  const parts: string[] = []
  for (const [size, bn, en] of UNITS) {
    const n = Math.floor(left / size)
    if (n > 0) parts.push(`${formatNumber(n, lang)} ${lang === 'bn' ? bn : en}`)
    left %= size
  }
  if (left > 0) parts.push(formatNumber(left, lang))
  return parts.join(' ')
}

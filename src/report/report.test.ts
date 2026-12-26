import { describe, expect, it } from 'vitest'
import { DEFAULT_PRICES } from '../config/prices'
import i18n from '../i18n'
import { calculateZakat } from '../lib/zakat'
import { buildReport, type ReportInput } from './model'
import { writePdf } from './pdf'

const input = (): ReportInput => ({
  result: calculateZakat({ gold: [{ carat: 'k22', bhori: 3 }], assets: { inHand: 475_000 }, debts: { personalLoans: 96_000 }, prices: DEFAULT_PRICES }),
  prices: DEFAULT_PRICES, ownPrices: false, yearType: 'lunar', instalments: 'year', state: 'due', date: '2026-12-26', name: ' Amina ',
  payments: [{ id: 'a', amount: 12_000, date: '2026-12-26', hijriYear: 1448, recipient: '' }],
})

describe('the report', () => {
  it.each(['bn', 'en'])('is complete in %s, with no missing text', async (lang) => {
    await i18n.changeLanguage(lang)
    const report = buildReport(i18n.t, lang, input())
    const text = JSON.stringify(report)
    expect(text).not.toMatch(/\b(fields|result|report|give|gave|metal|rules|wealth)\.[a-z]/i)
    expect(text).not.toMatch(/{{|undefined|NaN/)
    expect(report.name).toBe('Amina')
  })
  it('shows the zakat, what was paid and what is left', async () => {
    await i18n.changeLanguage('en')
    const text = JSON.stringify(buildReport(i18n.t, 'en', input()))
    for (const amount of ['22,054', '12,000', '10,054', '1,37,550', '5,03,177']) expect(text).toContain(amount)
  })
})

it('writes a PDF whose object table points at the objects', () => {
  const file = writePdf([{ jpeg: new Uint8Array([1, 2, 3]), width: 2, height: 3 }, { jpeg: new Uint8Array([4]), width: 2, height: 3 }], 'যাকাত')
  const text = new TextDecoder('latin1').decode(file)
  const start = Number(text.match(/startxref\n(\d+)/)?.[1])
  expect(text.slice(start, start + 4)).toBe('xref')
  const rows = text.slice(start).split('\n').slice(3).filter((row) => row.endsWith(' n '))
  expect(rows).toHaveLength(9)
  rows.forEach((row, i) => expect(text.slice(Number(row.slice(0, 10))).startsWith(`${i + 1} 0 obj`)).toBe(true))
})

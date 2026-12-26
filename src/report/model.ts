import type { TFunction } from 'i18next'
import { formatHijri } from '../lib/dates'
import { NOT_RECEIVE, RECEIVE } from '../lib/foundations'
import { formatDate, formatNumber, formatTaka } from '../lib/number'
import { paidIn, type PaymentRecord } from '../lib/records'
import type { Prices, YearType, ZakatResult } from '../lib/zakat'

export interface ReportRow { name: string; detail?: string; value: string; strong?: boolean }
export interface Report {
  title: string
  app: string
  dates: string
  name: string
  headline: { label: string; value: string; note: string }
  sections: { title: string; rows: ReportRow[] }[]
  rules: { title: string; items: string[] }
  /** Shown side by side */
  lists: { title: string; items: string[] }[]
  footer: string
}

export interface ReportInput {
  result: ZakatResult
  prices: Prices
  ownPrices: boolean
  yearType: YearType
  instalments: 'now' | 'year'
  state: 'due' | 'notYet' | 'exempt' | 'below'
  date: string
  name: string
  payments: PaymentRecord[]
}

/** Turns a calculation into plain text rows. No drawing here, so it can be tested. */
export function buildReport(t: TFunction, lang: string, input: ReportInput): Report {
  const { result, prices, payments } = input
  const taka = (n: number) => formatTaka(n, lang)
  const rate = formatNumber(result.rate * 100, lang, 3)
  const weight = (n: number) => t('metal.weight', { weight: formatNumber(n, lang, 3) })
  const { basis, have, need, met } = result.nisab
  const paid = paidIn(payments)

  const sections: Report['sections'] = [{
    title: t('result.assets'),
    rows: [
      ...result.metals.map((m): ReportRow => ({
        name: `${t(`wealth.items.${m.metal}.name`)}, ${t(`metal.${m.carat}`)}`,
        detail: t('metal.sum', { weight: formatNumber(m.bhori, lang, 3), price: taka(prices[m.metal][m.carat]), resale: formatNumber(prices.resale * 100, lang, 1), total: taka(m.amount) }),
        value: taka(m.amount),
      })),
      ...result.assets.map((a): ReportRow => ({ name: t(`fields.${a.id}.name`), value: taka(a.amount) })),
      { name: t('result.totalAssets'), value: taka(result.total), strong: true },
    ],
  }]
  if (result.debts.length > 0) {
    sections.push({
      title: t('result.debts'),
      rows: [...result.debts.map((d): ReportRow => ({ name: t(`fields.${d.id}.name`), value: taka(d.amount) })), { name: t('report.totalDebts'), value: taka(result.totalDebts), strong: true }],
    })
  }
  sections.push({
    title: t('report.calculation'),
    rows: [
      { name: t('result.net'), value: taka(result.net) },
      basis === 'value'
        ? { name: t('result.nisab'), detail: t('result.nisabValue', { need: taka(need), price: taka(prices.silverNisab) }), value: taka(need) }
        : { name: t('result.nisab'), detail: t(`wealth.items.${basis}.name`), value: weight(need) },
      { name: t('report.reached'), detail: basis === 'value' ? undefined : t('result.have', { have: weight(have) }), value: t(met ? 'common.yes' : 'common.no') },
      { name: t('result.zakatRow', { rate }), value: taka(result.zakat), strong: true },
    ],
  })
  if (payments.length > 0) {
    sections.push({
      title: t('report.payments'),
      rows: [
        ...payments.map((p): ReportRow => ({ name: p.recipient || t('gave.unnamed'), detail: formatDate(p.date, lang), value: taka(p.amount) })),
        { name: t('gave.paid'), value: taka(paid), strong: true },
        { name: t('gave.remaining'), value: taka(Math.max(0, result.zakat - paid)), strong: true },
      ],
    })
  }

  return {
    title: t('report.title'),
    app: t('nav.brand'),
    dates: `${formatDate(input.date, lang)} | ${formatHijri(input.date, lang)} ${t('report.hijriNote')}`,
    name: input.name.trim(),
    headline: {
      label: t(input.state === 'due' ? 'result.due' : `result.${input.state}`),
      value: input.state === 'below' ? taka(0) : taka(result.zakat),
      note: t(`report.state.${input.state}`),
    },
    sections,
    rules: {
      title: t('report.rules'),
      items: [
        t('result.school'),
        t(input.yearType === 'lunar' ? 'report.lunar' : 'report.solar', { rate }),
        ...(result.debts.some((d) => d.id.startsWith('instalments')) ? [t(input.instalments === 'year' ? 'report.instalmentsYear' : 'report.instalmentsNow')] : []),
        ...(input.ownPrices ? [t('rules.own')] : [t('rules.marketDate', { date: formatDate(prices.date, lang) }), t('rules.nisabDate', { date: formatDate(prices.nisabDate, lang) })]),
        t('report.sources'),
      ],
    },
    lists: [
      { title: t('give.canTitle'), items: RECEIVE.map((k) => t(`give.can.${k}`)) },
      { title: t('give.cannotTitle'), items: NOT_RECEIVE.map((k) => t(`give.cannot.${k}`)) },
    ],
    footer: t('footer.disclaimer'),
  }
}

import { ArrowUpRight, Check, Copy, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCES } from '../../lib/fields'
import { FOUNDATIONS, NOT_RECEIVE, RECEIVE } from '../../lib/foundations'
import { formatTaka } from '../../lib/number'
import { paidIn } from '../../lib/records'
import { useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { useYearPayments } from '../../store/giving'

function CopyAmount({ amount }: { amount: number }) {
  const { t } = useTranslation()
  const [state, setState] = useState<'copy' | 'copied' | 'copyFailed'>('copy')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(amount)) // plain digits, ready for a payment form
      setState('copied')
    } catch {
      setState('copyFailed')
    }
    setTimeout(() => setState('copy'), 3000)
  }
  return (
    <button type="button" className="btn btn-quiet bg-card" onClick={copy}>
      {state === 'copied' ? <Check aria-hidden className="size-5" /> : <Copy aria-hidden className="size-5" />}
      <span aria-live="polite">{t(`give.${state}`)}</span>
    </button>
  )
}

export function Give() {
  const { t, i18n } = useTranslation()
  const goTo = useFlow((s) => s.goTo)
  const result = useResult()
  const left = Math.max(0, result.zakat - paidIn(useYearPayments()))

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('give.title')}</h2>
      <p className="mt-2 text-muted">{t('give.body')}</p>

      {left > 0 && (
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-well p-4">
          <div>
            <p className="text-sm text-muted">{t('give.amount')}</p>
            <p className="text-3xl font-extrabold leading-tight text-brass wrap-anywhere">{formatTaka(left, i18n.language)}</p>
          </div>
          <CopyAmount amount={left} />
        </div>
      )}
      <p className="mt-4 rounded-2xl bg-accent-soft p-4 font-semibold">{t('give.remind')}</p>

      <ul className="mt-4 space-y-2.5">
        {FOUNDATIONS.map(({ id, url }) => (
          <li key={id}>
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 transition hover:bg-well">
              <span>
                <span className="block font-bold leading-snug">{t(`give.names.${id}`)}</span>
                <span className="block text-sm text-muted">{new URL(url).hostname.replace('www.', '')}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-[15px] font-semibold">
                <span className="sr-only">{t('give.newTab')}</span>
                <span className="hidden sm:inline">{t('give.open')}</span>
                <ArrowUpRight aria-hidden className="size-5 text-brass transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[15px] text-muted">{t('give.independent')}</p>
      <p className="mt-1 text-[15px] text-muted">{t('give.direct')}</p>

      <div className="mt-4 space-y-2.5">
        {([['can', RECEIVE, Check], ['cannot', NOT_RECEIVE, X]] as const).map(([group, keys, Icon]) => (
          <details key={group} className="rounded-2xl border border-line px-4">
            <summary className="flex min-h-12 items-center font-semibold">{t(`give.${group}Title`)}</summary>
            <ul className="space-y-1.5 pb-3 text-[15px]">
              {keys.map((key) => (
                <li key={key} className="flex gap-2.5"><Icon aria-hidden className="mt-1 size-4 shrink-0 text-brass" />{t(`give.${group}.${key}`)}</li>
              ))}
            </ul>
            <p className="pb-1 text-sm text-muted">
              {group === 'can' && <a className="link mr-4 inline-flex min-h-11 items-center" href="https://quran.com/9/60" target="_blank" rel="noopener noreferrer">{t('give.eight')}</a>}
              <a className="link inline-flex min-h-11 min-w-11 items-center" href={SOURCES.foundation} target="_blank" rel="noopener noreferrer">{t('amounts.source')}</a>
            </p>
          </details>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => goTo('result')}>{t('common.back')}</button>
        <button type="button" className="btn btn-main" onClick={() => goTo('gave')}>{t('give.given')}</button>
      </div>
    </>
  )
}

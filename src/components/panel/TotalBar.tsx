import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatTaka } from '../../lib/number'
import { useResult } from '../../store/calculation'
import { useFlow, type Step } from '../../store/flow'

/** Stays at the bottom of the panel while the user types. */
export function TotalBar({ back, next, nextLabel, afterDebts }: { back: Step; next: Step; nextLabel: string; afterDebts?: boolean }) {
  const { t, i18n } = useTranslation()
  const { goTo, answers } = useFlow()
  const result = useResult()
  const taka = (n: number) => formatTaka(n, i18n.language)
  const wealth = taka(afterDebts ? result.net : result.total)
  const zakat = result.nisab.met || result.total === 0 ? taka(result.zakat) : t('total.below')
  const spoken = t('total.spoken', { wealth, zakat })

  // Screen readers hear the total once the user pauses, not after every key.
  const [heard, setHeard] = useState('')
  useEffect(() => {
    if (result.total === 0) return
    const timer = setTimeout(() => setHeard(spoken), 1200)
    return () => clearTimeout(timer)
  }, [spoken, result.total])

  return (
    <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-6 rounded-b-[27px] border-t border-line bg-card px-5 pb-4 pt-3 sm:-mx-8 sm:-mb-8 sm:px-8 sm:pb-5">
      <p role="status" className="sr-only">{heard}</p>
      <dl className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <dt className="text-sm text-muted">{t(afterDebts ? 'total.net' : 'total.wealth')}</dt>
          <dd className="text-lg font-bold tabular-nums leading-tight">{wealth}</dd>
        </div>
        <div className="ml-auto text-right">
          <dt className="text-sm text-muted">{t(answers.year === false || answers.adult === false ? 'total.estimate' : 'total.zakat')}</dt>
          <dd className={`font-extrabold tabular-nums leading-tight ${result.nisab.met ? 'text-2xl text-brass' : 'text-lg'}`}>{zakat}</dd>
        </div>
      </dl>
      <div className="mt-3 flex justify-between gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => goTo(back)}>{t('common.back')}</button>
        <button type="button" className="btn btn-main" onClick={() => goTo(next)}>{nextLabel}</button>
      </div>
    </div>
  )
}

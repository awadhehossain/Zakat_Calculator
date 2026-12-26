import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CATEGORY_IDS } from '../../lib/categories'
import { formatNumber } from '../../lib/number'
import { useFlow } from '../../store/flow'
import { ItemArt } from '../stage/ItemArt'

export function WealthPicker() {
  const { t, i18n } = useTranslation()
  const { picked, toggle, clearPicked, goTo } = useFlow()

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('wealth.title')}</h2>
      <p className="mt-2 text-muted">{t('wealth.body')}</p>

      <div className="mt-3 flex min-h-11 items-center justify-between gap-3">
        <p aria-live="polite" className="font-semibold">
          {t('wealth.count', { count: picked.length, formatted: formatNumber(picked.length, i18n.language) })}
        </p>
        {picked.length > 0 && (
          <button type="button" className="min-h-11 rounded-lg px-2 font-semibold underline underline-offset-4" onClick={clearPicked}>{t('wealth.clear')}</button>
        )}
      </div>

      <div className="mt-1 grid grid-cols-2 gap-2.5">
        {CATEGORY_IDS.map((id) => {
          const on = picked.includes(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(id)}
              className="group relative flex flex-col gap-2 rounded-2xl border-2 border-transparent bg-well p-3 text-left transition duration-200 hover:border-line active:scale-[.98] aria-pressed:border-accent aria-pressed:bg-accent-soft sm:flex-row sm:items-center sm:gap-3"
            >
              <svg viewBox="-2 -4 124 90" aria-hidden className="w-16 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"><ItemArt id={id} /></svg>
              <span className="min-w-0">
                <span className="block font-bold leading-snug">{t(`wealth.items.${id}.name`)}</span>
                <span className="block text-[13px] leading-snug text-muted">{t(`wealth.items.${id}.hint`)}</span>
              </span>
              <span className="absolute right-2.5 top-2.5 grid size-6 scale-50 place-items-center rounded-full bg-accent text-on-accent opacity-0 transition duration-200 group-aria-pressed:scale-100 group-aria-pressed:opacity-100">
                <Check aria-hidden className="size-4" strokeWidth={3} />
              </span>
            </button>
          )
        })}
      </div>

      <details className="mt-4 rounded-2xl border border-line px-4">
        <summary className="flex min-h-12 items-center font-semibold">{t('wealth.exemptTitle')}</summary>
        <p className="text-[15px] text-muted">{t('wealth.exempt')}</p>
        <p className="pb-4 pt-2 text-[15px] text-muted">{t('wealth.interest')}</p>
      </details>

      <div className="mt-6 flex justify-between gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => goTo('eligibility')}>{t('common.back')}</button>
        <button type="button" className="btn btn-main" disabled={picked.length === 0} onClick={() => goTo('amounts')}>{t('common.next')}</button>
      </div>
    </>
  )
}

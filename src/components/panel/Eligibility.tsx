import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { QUESTIONS, useFlow } from '../../store/flow'

export function Eligibility() {
  const { t } = useTranslation()
  const { answers, answer, goTo } = useFlow()
  const complete = QUESTIONS.every((q) => answers[q] !== undefined)

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('eligibility.title')}</h2>
      <p className="mt-2 text-muted">{t('eligibility.body')}</p>

      <div className="mt-4 divide-y divide-line">
        {QUESTIONS.map((q) => (
          <fieldset key={q} className="py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <legend className="contents"><span className="font-semibold">{t(`eligibility.${q}`)}</span></legend>
              <div className="flex shrink-0 gap-2">
                {[true, false].map((value) => (
                  <label key={String(value)} className="relative flex-1 sm:flex-none">
                    <input type="radio" name={q} checked={answers[q] === value} onChange={() => answer(q, value)} className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-xl" />
                    <span className="flex min-h-11 min-w-18 items-center justify-center rounded-xl border border-line px-4 font-semibold transition peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent">
                      {t(value ? 'common.yes' : 'common.no')}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <AnimatePresence initial={false}>
              {answers[q] === false && (
                <motion.p role="status" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-[15px] text-muted">
                  <span className="block pt-2">{t(`eligibility.${q}No`)}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </fieldset>
        ))}
      </div>

      <details className="rounded-2xl bg-well px-4">
        <summary className="flex min-h-12 items-center font-semibold">{t('eligibility.nisabTitle')}</summary>
        <p className="pb-4 text-[15px] text-muted">{t('eligibility.nisab')}</p>
      </details>

      <div className="mt-6 flex justify-between gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => goTo('welcome')}>{t('common.back')}</button>
        <button type="button" className="btn btn-main" disabled={!complete} onClick={() => goTo('wealth')}>{t('common.next')}</button>
      </div>
    </>
  )
}

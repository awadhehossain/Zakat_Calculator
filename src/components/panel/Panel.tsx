import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { STEPS, useFlow } from '../../store/flow'
import { Amounts } from './Amounts'
import { Debts } from './Debts'
import { Eligibility } from './Eligibility'
import { Result } from './Result'
import { WealthPicker } from './WealthPicker'
import { Welcome } from './Welcome'

const VIEWS = { welcome: Welcome, eligibility: Eligibility, wealth: WealthPicker, amounts: Amounts, debts: Debts, result: Result }

export function Panel() {
  const { t } = useTranslation()
  const step = useFlow((s) => s.step)
  const card = useRef<HTMLElement>(null)
  const first = useRef(true)
  const View = VIEWS[step]
  const at = STEPS.indexOf(step)

  // Move focus to the new heading, so keyboard and screen reader users follow the step.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const timer = setTimeout(() => {
      const heading = card.current?.querySelector<HTMLElement>('h1, h2')
      heading?.focus({ preventScroll: true })
      // Steps differ in height. Bring the top of the panel back if it is out of sight.
      const top = card.current?.getBoundingClientRect().top ?? 0
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (top < 0 || top > innerHeight * 0.6) card.current?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
    }, 260)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <section id="panel" ref={card} className="relative z-10 scroll-mt-4 rounded-[28px] border border-line bg-card p-5 shadow-[0_24px_60px_-24px_rgb(10_18_48/.45)] sm:p-8">
      <div role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={at + 1} aria-label={t('progress.label', { current: at + 1, total: STEPS.length })} className="mb-6 flex gap-2">
        {STEPS.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= at ? 'bg-accent' : 'bg-line'}`} />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22 }}
        >
          <View />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

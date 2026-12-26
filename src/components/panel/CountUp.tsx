import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatTaka } from '../../lib/number'

/** Counts up to the amount. Screen readers get the final figure at once. */
export function CountUp({ value }: { value: number }) {
  const { i18n } = useTranslation()
  const still = useReducedMotion()
  const [shown, setShown] = useState(still ? value : 0)
  // After a change it goes on from the figure on screen, not from zero.
  const from = useRef(0)
  useEffect(() => {
    if (still) return setShown(value)
    const run = animate(from.current, value, { duration: from.current ? 0.6 : 1.3, ease: [0.2, 0.7, 0.2, 1], onUpdate: (n) => { from.current = n; setShown(n) }, onComplete: () => setShown(value) })
    return () => run.stop()
  }, [value, still])
  return (
    <>
      <span aria-hidden>{formatTaka(shown, i18n.language)}</span>
      <span className="sr-only">{formatTaka(value, i18n.language)}</span>
    </>
  )
}

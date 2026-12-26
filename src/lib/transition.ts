import { flushSync } from 'react-dom'

type Kind = 'theme' | 'lang'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Runs a state change inside a browser view transition.
 * theme: the new look opens as a circle from the pressed button.
 * lang:  the whole page crossfades, so text of a different length never jumps.
 */
export function withTransition(kind: Kind, change: () => void, origin?: Element | null) {
  const root = document.documentElement
  if (!document.startViewTransition || calm()) return change()

  if (origin) {
    const box = origin.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.style.setProperty('--vt-x', `${x}px`)
    root.style.setProperty('--vt-y', `${y}px`)
    root.style.setProperty('--vt-r', `${radius}px`)
  }

  root.dataset.vt = kind
  const transition = document.startViewTransition(() => flushSync(change))
  const done = () => {
    if (root.dataset.vt === kind) delete root.dataset.vt
  }
  transition.finished.then(done, done)
}

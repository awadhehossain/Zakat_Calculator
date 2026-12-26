import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { withTransition } from '../../lib/transition'
import { useSettings } from '../../store/settings'
import { useMode } from './useMode'

export function ThemeToggle() {
  const { t } = useTranslation()
  const button = useRef<HTMLButtonElement>(null)
  const mode = useMode()
  const next = mode === 'dark' ? 'light' : 'dark'
  const Icon = mode === 'dark' ? Moon : Sun

  const change = () =>
    withTransition('theme', () => {
      document.documentElement.dataset.mode = next
      useSettings.getState().setMode(next)
    }, button.current)

  const label = t(next === 'dark' ? 'nav.toDark' : 'nav.toLight')
  return (
    <button ref={button} type="button" onClick={change} aria-label={label} title={label} className="chip size-11 overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={mode}
          initial={{ y: 22, rotate: -70, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -22, rotate: 70, opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Icon className="size-5 text-brass" aria-hidden />
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

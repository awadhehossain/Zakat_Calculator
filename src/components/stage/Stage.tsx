import { AnimatePresence, motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useFlow } from '../../store/flow'
import { Character } from './Character'
import { ItemArt } from './ItemArt'

/** Bottom centre of each place in the pile. Lower places fill first, so nothing floats. */
const PLACES = [
  [168, 500], [432, 500], [58, 500], [542, 500], [112, 419],
  [488, 419], [212, 419], [388, 419], [160, 338], [440, 338],
] as const

export function Stage() {
  const { t } = useTranslation()
  const picked = useFlow((s) => s.picked)

  return (
    <section className="mx-auto w-full max-w-[250px] self-end sm:max-w-[320px] lg:sticky lg:bottom-4 lg:max-w-[600px]">
      <svg viewBox="0 100 600 450" role="img" aria-label={t('stage.label')} className="block w-full overflow-visible">
        <ellipse cx="300" cy="508" rx="296" ry="36" fill="var(--rug)" />
        <ellipse cx="300" cy="508" rx="276" ry="29" fill="none" stroke="var(--rug-line)" strokeWidth="3" />
        <ellipse cx="300" cy="508" rx="262" ry="24" fill="none" stroke="var(--rug-line)" strokeWidth="2" strokeDasharray="3 13" strokeLinecap="round" />
        <AnimatePresence>
          {picked.map((id, i) => {
            const [x, y] = PLACES[i]!
            return (
              <motion.g
                key={id}
                initial={{ x, y: y - 260, opacity: 0, scale: 0.6 }}
                animate={{ x, y, opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.4, y: y - 40 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
              >
                <g transform="translate(-57 -78) scale(.95)"><ItemArt id={id} /></g>
              </motion.g>
            )
          })}
        </AnimatePresence>
        <g transform="translate(300 512)"><Character /></g>
      </svg>
    </section>
  )
}

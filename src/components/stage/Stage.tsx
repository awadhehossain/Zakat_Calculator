import { AnimatePresence, motion } from 'framer-motion'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useFlow } from '../../store/flow'
import type { Mode } from '../../store/settings'
import { useMode } from '../layout/useMode'
import { Makkah } from '../scene/Makkah'
import { NightMosque } from '../scene/NightMosque'
import { Rug } from '../scene/Rug'
import { Character } from './Character'
import { ItemArt } from './ItemArt'

/** Bottom centre of each place in the pile. Lower places fill first, so nothing floats. */
const PLACES = [
  [168, 500], [432, 500], [58, 500], [542, 500], [112, 419],
  [488, 419], [212, 419], [388, 419], [212, 338], [388, 338],
] as const

const Scenery = memo(({ mode }: { mode: Mode }) => (
  <svg aria-hidden viewBox="0 100 600 474" className="absolute inset-0 size-full overflow-visible will-change-transform">
    {mode === 'dark' ? <NightMosque /> : <Makkah />}
    <Rug />
  </svg>
))

export function Stage() {
  const { t } = useTranslation()
  const mode = useMode()
  const picked = useFlow((s) => s.picked)

  return (
    <section className="relative mx-auto w-full max-w-[250px] self-end pt-9 sm:max-w-[320px] lg:pt-0 lg:sticky lg:bottom-4 lg:max-w-[600px]">
      {/* On a phone the panel can be many screens long, so the floor carries on beneath it. */}
      <div aria-hidden className="absolute left-1/2 top-[calc(100%+20rem)] h-[600rem] w-screen -translate-x-1/2 bg-ground lg:hidden" />
      {/* Separate layers: only the moving ones are redrawn, never the detailed scene. */}
      <div role="img" aria-label={t('stage.label')} className="relative aspect-[600/474]">
        <Scenery mode={mode} />
        <svg aria-hidden viewBox="0 100 600 474" className="absolute inset-0 size-full overflow-visible">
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
        </svg>
        <svg aria-hidden viewBox="-125 -392 290 412" className="breathe absolute left-[29.170%] top-[4.220%] w-[48.330%] overflow-visible">
          <Character />
        </svg>
      </div>
    </section>
  )
}

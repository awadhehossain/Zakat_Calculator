import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { SABA } from '../../content/saba'
import { formatTaka } from '../../lib/number'
import { chime } from '../../lib/sound'
import { TIMING, useGiving, type Phase } from '../../store/giving'

const AFTER: Record<string, Phase> = { giving: 'quiet', quiet: 'barakah', barakah: 'verse' }

/** Drives the giving moment. The stage beside it shows the same phase in 3D. */
export function MomentView() {
  const { t, i18n } = useTranslation()
  const { phase, moment, run, sound, setPhase, setSound, play, finish } = useGiving()
  const still = useReducedMotion()
  const top = useRef<HTMLDivElement>(null)
  const taka = (n: number) => formatTaka(n, i18n.language)

  useEffect(() => {
    top.current?.focus({ preventScroll: true })
    // On a phone the stage is above the panel, so the scene is brought into view.
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
  }, [run, still])

  useEffect(() => {
    if (phase === 'idle' || phase === 'verse') return
    if (still) return setPhase('verse')
    const timer = setTimeout(() => setPhase(AFTER[phase]!), TIMING[phase])
    return () => clearTimeout(timer)
  }, [phase, run, still, setPhase])

  useEffect(() => {
    if (!sound) return
    if (phase === 'giving') chime(440)
    if (phase === 'barakah') [528, 660, 792].forEach((pitch, i) => setTimeout(() => chime(pitch), i * 320))
  }, [phase, run, sound])

  if (!moment) return null
  const stays = moment.before - moment.amount

  return (
    <div ref={top} tabIndex={-1} role="group" aria-label={t('moment.label')} className="flex min-h-[22rem] flex-col outline-none">
      <div className="grid flex-1 place-items-center py-6 text-center">
        <AnimatePresence mode="wait">
          {phase === 'verse' ? (
            <div key="verse">
              <div lang="ar" dir="rtl" className="font-quran text-[1.7rem] leading-[2.3] sm:text-[2rem]">
                {SABA.lines.map((line, i) => (
                  <motion.p key={line} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, delay: i * 1.9 }}>{line}</motion.p>
                ))}
              </div>
              <motion.div initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 5.8 }}>
                <p className="mx-auto mt-4 max-w-[34ch] text-balance text-xl font-bold leading-snug">{t('moment.meaning')}</p>
                <p className="mt-1 text-sm text-muted">{t('moment.part')}</p>
                <a className="link mt-2 inline-flex min-h-11 items-center font-semibold" href={SABA.url} target="_blank" rel="noopener noreferrer">{t('moment.source')}</a>
              </motion.div>
            </div>
          ) : (
            <motion.div key={phase} role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {phase === 'giving' && (
                <>
                  <p className="text-balance text-2xl font-extrabold leading-snug text-brass sm:text-3xl">{t('moment.leaves', { amount: taka(moment.amount) })}</p>
                  {stays > 0 && <p className="mt-2 text-lg text-muted">{t('moment.stays', { amount: taka(stays) })}</p>}
                </>
              )}
              {phase === 'quiet' && <p className="text-xl font-semibold text-muted">{t('moment.accept')}</p>}
              {phase === 'barakah' && (
                <>
                  <p className="text-balance text-2xl font-extrabold leading-snug text-brass sm:text-3xl">{t('moment.barakah')}</p>
                  <p className="mx-auto mt-2 max-w-[40ch] text-[15px] text-muted">{t('moment.symbolic')}</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="chip size-12" aria-label={t(sound ? 'moment.soundOff' : 'moment.soundOn')} onClick={() => setSound(!sound)}>
          {sound ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
        </button>
        <div className="flex flex-wrap gap-3">
          {phase === 'verse' ? (
            <>
              {!still && <button type="button" className="btn btn-quiet" onClick={() => play(moment)}><RotateCcw aria-hidden className="size-5" />{t('moment.replay')}</button>}
              <button type="button" className="btn btn-main" onClick={finish}>{t('common.next')}</button>
            </>
          ) : (
            <button type="button" className="btn btn-quiet" onClick={() => setPhase('verse')}>{t('moment.skip')}</button>
          )}
        </div>
      </div>
    </div>
  )
}

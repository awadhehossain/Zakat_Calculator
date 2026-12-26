import { useReducedMotion } from 'framer-motion'
import { Component, lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { pileSize, stoneCount } from '../../lib/pile'
import { categoryTotal, useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { useGiving } from '../../store/giving'
import type { Mode } from '../../store/settings'
import { useMode } from '../layout/useMode'
import { Makkah } from '../scene/Makkah'
import { NightMosque } from '../scene/NightMosque'
import { Rug } from '../scene/Rug'
import { can3D } from './can3D'
import { Illustration } from './Illustration'

const Stage3D = lazy(() => import('./three/Stage3D'))

const Scenery = memo(({ mode, rug }: { mode: Mode; rug: boolean }) => (
  <svg aria-hidden viewBox="0 100 600 474" className="absolute inset-0 size-full overflow-visible will-change-transform">
    {mode === 'dark' ? <NightMosque /> : <Makkah />}
    {rug && <Rug />}
  </svg>
))

/** If anything in the 3D part breaks, the drawing stays. */
class Safe extends Component<{ onFail: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError = () => ({ broken: true })
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.broken ? null : this.props.children }
}

/** Items chosen by the user, with the size of each one */
function usePile() {
  const picked = useFlow((s) => s.picked)
  const result = useResult()
  const key = picked.map((id) => `${id}:${pileSize(categoryTotal(id, result))}`).join()
  // Sizes move in steps, so most key presses leave the scene alone.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => picked.map((id) => ({ id, size: pileSize(categoryTotal(id, result)) })), [key])
  return { items, stones: stoneCount(result.totalDebts) }
}

export function Stage() {
  const { t } = useTranslation()
  const mode = useMode()
  const still = useReducedMotion() ?? false
  const { items, stones } = usePile()
  const { phase, run, moment } = useGiving()
  // Only the part that was given leaves the pile. The small growth afterwards is a symbol, never a figure.
  const kept = moment && moment.before > 0 ? 1 - Math.min(1, moment.amount / moment.before) : 1
  const share = phase === 'idle' ? 1 : Math.max(0.55, kept) * (phase === 'barakah' || phase === 'verse' ? 1.07 : 1)
  const frame = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'drawing' | 'loading' | 'ready'>('drawing')
  const [seen, setSeen] = useState(true)
  const failed = useRef(false)

  // The page comes first. The 3D part is fetched when the browser has nothing else to do.
  useEffect(() => {
    const begin = () => { if (!failed.current && can3D()) setState('loading') }
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(begin, { timeout: 1500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(begin, 400)
    return () => clearTimeout(id)
  }, [])

  // Nothing is drawn while the stage is scrolled out of sight.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry?.isIntersecting ?? true))
    if (frame.current) watcher.observe(frame.current)
    return () => watcher.disconnect()
  }, [])

  const onReady = useCallback(() => setState('ready'), [])
  const onFail = useCallback(() => {
    failed.current = true
    setState('drawing')
    if (backdrop.current) backdrop.current.style.transform = ''
  }, [])
  const ready = state === 'ready'

  return (
    <section className="relative mx-auto w-full max-w-[250px] self-end pt-9 sm:max-w-[320px] lg:pt-0 lg:sticky lg:bottom-4 lg:max-w-[600px]">
      {/* On a phone the panel can be many screens long, so the floor carries on beneath it. */}
      <div aria-hidden className="absolute left-1/2 top-[calc(100%+20rem)] h-[600rem] w-screen -translate-x-1/2 bg-ground lg:hidden" />
      {/* Separate layers: only the moving ones are redrawn, never the detailed scene. */}
      <div ref={frame} role="img" aria-label={t('stage.label')} className="relative aspect-[600/474]">
        <div ref={backdrop} className="absolute inset-0"><Scenery mode={mode} rug={!ready} /></div>
        {!ready && <Illustration items={items} stones={stones} phase={phase} run={run} />}
        {state !== 'drawing' && (
          <div className={`absolute inset-0 ${ready ? 'animate-[appear_.4s_ease-out]' : 'opacity-0'}`}>
            <Safe onFail={onFail}>
              <Suspense fallback={null}>
                <Stage3D mode={mode} items={items} stones={stones} phase={phase} run={run} share={share} still={still} running={seen} backdrop={backdrop} onReady={onReady} onFail={onFail} />
              </Suspense>
            </Safe>
          </div>
        )}
      </div>
    </section>
  )
}

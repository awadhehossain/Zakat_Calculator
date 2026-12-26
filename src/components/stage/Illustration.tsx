import { AnimatePresence, motion } from 'framer-motion'
import { Character } from './Character'
import { ItemArt } from './ItemArt'
import type { Phase } from '../../store/giving'
import type { PileItem } from './three/Pile'

/** Bottom centre of each place. The left side stays low, so nothing stands in front of the Kaaba. */
const PLACES = [
  [168, 500], [432, 500], [58, 500], [542, 500], [432, 419],
  [542, 419], [432, 338], [542, 338], [112, 556], [488, 556],
] as const
const STONES = [[232, 566, 20], [262, 570, 16], [204, 569, 15], [247, 552, 17], [220, 551, 13], [282, 573, 12], [186, 572, 11], [234, 538, 14], [264, 554, 11]] as const

/** The whole stage as a drawing: shown while the 3D loads, and on devices without WebGL. */
export function Illustration({ items, stones, phase, run }: { items: PileItem[]; stones: number; phase: Phase; run: number }) {
  const after = phase === 'barakah' || phase === 'verse'
  return (
    <>
      <svg aria-hidden viewBox="0 100 600 474" className="absolute inset-0 size-full overflow-visible">
        <AnimatePresence>
          {items.map(({ id, size }, i) => {
            const [x, y] = PLACES[i]!
            return (
              <motion.g
                key={id}
                initial={{ x, y: y - (x < 200 ? 35 : 260), opacity: 0, scale: 0.6 }}
                animate={{ x, y, opacity: 1, scale: 0.86 + size * 0.12 }}
                exit={{ opacity: 0, scale: 0.4, y: y - 40 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
                style={{ originX: 0, originY: 0 }}
              >
                <g transform="translate(-60 -82)"><ItemArt id={id} /></g>
              </motion.g>
            )
          })}
        </AnimatePresence>
      </svg>
      <svg aria-hidden viewBox="-125 -392 290 412" className="breathe absolute left-[29.170%] top-[4.220%] w-[48.330%] overflow-visible">
        <Character />
      </svg>
      <svg aria-hidden viewBox="0 100 600 474" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <AnimatePresence>
          {STONES.slice(0, stones).map(([x, y, r], i) => (
            <motion.path key={x} d={`M${x - r} ${y}l${r * 0.25}-${r * 1.1} ${r * 0.8}-${r * 0.4} ${r * 0.75} ${r * 0.6} ${r * 0.3} ${r * 0.9}Z`}
              fill={['#8b8f96', '#7c8088', '#999da3'][i % 3]} stroke="#5f636a" strokeWidth="1.5" strokeLinejoin="round"
              initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.05 }} />
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {after && <motion.ellipse key="glow" cx="450" cy="500" rx="170" ry="60" fill="#ffd766" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} exit={{ opacity: 0 }} transition={{ duration: 1.5 }} />}
          {phase !== 'idle' && (
            <motion.g key="box" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <rect x="331" y="520" width="62" height="48" rx="5" fill="#0e6a54" /><rect x="327" y="512" width="70" height="11" rx="4" fill="#0a4f3f" /><rect x="345" y="515" width="34" height="3" rx="1.5" fill="#04241c" />
              <path d="M368 537a10 10 0 1 0 0 14 8 8 0 1 1 0-14Z" fill="#f0c26a" />
            </motion.g>
          )}
          {phase === 'giving' && Array.from({ length: 24 }, (_, i) => (
            <motion.circle key={`${run}-${i}`} r={3 + (i % 3)} fill="#ffc53d" initial={{ cx: 420 + (i % 5) * 30, cy: 470 - (i % 4) * 28, opacity: 0 }}
              animate={{ cx: 362, cy: [470 - (i % 4) * 28, 400 - (i % 6) * 9, 514], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.4, delay: i * 0.11, ease: 'easeInOut' }} />
          ))}
          {after && (
            <motion.g key="plant" initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 2.4, ease: 'easeOut' }} style={{ originX: 0.5, originY: 1 }}>
              <path d="M291 572V500M291 545q-22-10-26-36M291 545q22-10 26-36M291 530q-10-14-12-34M291 530q10-14 12-34" fill="none" stroke="#4f9a4a" strokeWidth="4" strokeLinecap="round" />
              {[[291, 494], [265, 504], [317, 504], [279, 492], [303, 492]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="5" ry="11" fill="#e9b136" />)}
              <path d="M276 556h30l-4 18h-22Z" fill="#b2643c" />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </>
  )
}

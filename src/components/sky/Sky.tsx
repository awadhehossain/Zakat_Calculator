import { useMode } from '../layout/useMode'
import { DaySky } from './DaySky'
import { NightSky } from './NightSky'

/** The fixed sky behind the whole page. */
export function Sky() {
  return (
    <div aria-hidden className="fixed inset-0 overflow-hidden bg-[linear-gradient(var(--sky-1),var(--sky-2)_42%,var(--sky-3)_78%)]">
      {useMode() === 'dark' ? <NightSky /> : <DaySky />}
    </div>
  )
}

import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatDate, formatNumber, formatTaka, spellAmount } from '../../lib/number'
import type { CalculationRecord } from '../../lib/records'

const H = 210
const LEFT = 62
const BASE = 168

/** 1, 2 or 5 times a power of ten, so the axis has round numbers */
function niceTop(max: number) {
  const power = 10 ** Math.floor(Math.log10(max))
  return ([1, 2, 5, 10].find((n) => n * power >= max) ?? 10) * power
}

/** One column per saved calculation, oldest first. The list under it holds the same figures. */
export function WealthChart({ records }: { records: CalculationRecord[] }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const title = useId()
  const [at, setAt] = useState<number | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [W, setWidth] = useState(520)
  // Drawn at its real width, so the labels keep their size on a phone.
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => { if (entry && entry.contentRect.width > 0) setWidth(Math.round(entry.contentRect.width)) })
    if (frame.current) watcher.observe(frame.current)
    return () => watcher.disconnect()
  }, [])
  const top = niceTop(Math.max(...records.map((r) => r.totals.net), 1))
  const slot = (W - LEFT - 8) / records.length
  const bar = Math.min(24, slot * 0.6)
  const y = (n: number) => BASE - (n / top) * (BASE - 34)
  const short = (iso: string) => new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(iso))
  const every = Math.ceil((records.length * 58) / (W - LEFT))
  const last = records.length - 1

  return (
    <figure className="mt-6">
      <figcaption id={title} className="text-xl font-bold">{t('dashboard.chart')}</figcaption>
      <div ref={frame} className="relative mt-2">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={t('dashboard.chartLabel')} className="block w-full overflow-visible" onPointerLeave={() => setAt(null)}>
          {[0, 0.5, 1].map((part) => (
            <g key={part}>
              <path d={`M${LEFT} ${y(top * part)}H${W}`} stroke="var(--line)" strokeWidth="1" />
              <text x={LEFT - 10} y={y(top * part) + 5} textAnchor="end" fontSize="14" fill="var(--muted)">{part === 0 ? formatNumber(0, lang) : spellAmount(top * part, lang)}</text>
            </g>
          ))}
          {records.map((r, i) => {
            const x = LEFT + 4 + slot * i + (slot - bar) / 2
            const height = Math.max(2, BASE - y(r.totals.net))
            const round = Math.min(4, height)
            const label = `${formatDate(r.date, lang)}: ${formatTaka(r.totals.net, lang)}`
            return (
              <g key={r.id} role="img" aria-label={label} tabIndex={0} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} className="outline-none">
                <rect x={LEFT + 4 + slot * i} y="20" width={slot} height={BASE - 20} fill="transparent" />
                <path d={`M${x} ${BASE}v${round - height}q0-${round} ${round}-${round}h${bar - round * 2}q${round} 0 ${round} ${round}v${height - round}Z`} fill="var(--accent)" opacity={at === null || at === i ? 1 : 0.45} />
                {(last - i) % every === 0 && <text x={x + bar / 2} y={BASE + 24} textAnchor="middle" fontSize="14" fill="var(--muted)">{short(r.date)}</text>}
              </g>
            )
          })}
        </svg>
        {at !== null && records[at] && (
          <div aria-hidden className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-line bg-card px-3 py-1.5 text-center shadow-lg"
            style={{ left: `clamp(5rem, ${((LEFT + 4 + slot * (at + 0.5)) / W) * 100}%, calc(100% - 5rem))` }}>
            <p className="font-bold leading-snug">{formatTaka(records[at].totals.net, lang)}</p>
            <p className="whitespace-nowrap text-[13px] text-muted">{formatDate(records[at].date, lang)}</p>
          </div>
        )}
      </div>
    </figure>
  )
}

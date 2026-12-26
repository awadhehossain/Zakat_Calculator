import type { CSSProperties } from 'react'

const CLOUDS = [
  { top: '9%', width: 330, time: 96, start: -0.36, kind: 0, opacity: 1 },
  { top: '19%', width: 220, time: 128, start: -0.62, kind: 1, opacity: 0.85 },
  { top: '4%', width: 180, time: 150, start: -0.1, kind: 1, opacity: 0.7 },
  { top: '29%', width: 260, time: 112, start: -0.86, kind: 0, opacity: 0.75 },
]

function Cloud({ kind }: { kind: number }) {
  return kind === 0 ? (
    <svg viewBox="0 0 330 130" className="w-full">
      <path d="M42 108a30 30 0 0 1 4-60 46 46 0 0 1 72-26 58 58 0 0 1 100 14 38 38 0 0 1 58 24 25 25 0 0 1 14 48Z" fill="url(#cloud)" />
      <path d="M118 22a58 58 0 0 1 100 14c-20-14-40-10-52 4-14-22-34-24-48-18ZM46 48c16-6 30-2 38 12-14-6-28-4-38-12Z" fill="#fff" />
      <path d="M42 108a30 30 0 0 1-23-18c30 12 58 2 84 6 30 6 58 2 84-2 40-4 72 8 118-6a25 25 0 0 1-15 20Z" fill="#c6dbe2" opacity=".7" />
    </svg>
  ) : (
    <svg viewBox="0 0 220 84" className="w-full">
      <path d="M26 70a20 20 0 0 1 6-39 34 34 0 0 1 60-13 32 32 0 0 1 56 12 22 22 0 0 1 38 16 13 13 0 0 1 4 24Z" fill="url(#cloud)" />
      <path d="M92 18a32 32 0 0 1 56 12c-14-6-24-4-32 4-6-10-14-16-24-16Z" fill="#fff" />
      <path d="M26 70a20 20 0 0 1-14-14c30 10 60 2 88 4 34 2 64 4 100-2a13 13 0 0 1-10 12Z" fill="#c6dbe2" opacity=".7" />
    </svg>
  )
}

/** Each bird has two wings that fold at the shoulder. */
function Bird({ x, y, size, beat }: { x: number; y: number; size: number; beat: number }) {
  const wing = { animationDuration: `${beat}s` } as CSSProperties
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill="#3d4f58">
      <path className="flap" style={wing} d="M1 0C-5-9-14-15-27-16-19-10-12-4-5 3Z" />
      <path className="flap" style={wing} d="M1 0C5-10 12-17 25-20 19-11 13-3 6 3Z" />
      <path d="M-13 3C-7-1 4-3 11-1l7 1.500-6 2C5 6-5 6-11 5l-7 2Z" />
    </g>
  )
}
const FLOCK = [
  [150, 30, 0.9, 0.62], [112, 48, 0.8, 0.7], [118, 14, 0.75, 0.58],
  [74, 66, 0.72, 0.66], [80, 0, 0.66, 0.74], [38, 40, 0.62, 0.6],
] as const

export function DaySky() {
  return (
    <>
      <svg className="absolute size-0">
        <defs>
          <linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#fff" /><stop offset="1" stopColor="#e6f0f1" />
          </linearGradient>
        </defs>
      </svg>

      <svg viewBox="0 0 300 300" className="absolute right-[-3%] top-10 w-40 lg:left-[2%] lg:right-auto lg:top-14 lg:w-72">
        <radialGradient id="sunglow"><stop offset=".22" stopColor="#fff1c4" stopOpacity=".95" /><stop offset="1" stopColor="#fff1c4" stopOpacity="0" /></radialGradient>
        <radialGradient id="sun"><stop offset=".3" stopColor="#fff3c9" /><stop offset="1" stopColor="#ffcf74" /></radialGradient>
        <circle cx="150" cy="150" r="148" fill="url(#sunglow)" />
        <circle cx="150" cy="150" r="46" fill="url(#sun)" />
      </svg>
      <svg viewBox="0 0 300 300" className="spin absolute right-[-3%] top-10 w-40 lg:left-[2%] lg:right-auto lg:top-14 lg:w-72" fill="#ffe3a0" opacity=".55">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 22.5} 150 150)`} d={i % 2 ? 'M147 92h6l-3-20Z' : 'M146 92h8l-4-34Z'} />
        ))}
      </svg>

      {CLOUDS.map((c, i) => (
        <div key={i} className="drift absolute left-0" style={{ top: c.top, width: `clamp(${c.width * 0.45}px, ${c.width / 13}vw, ${c.width}px)`, opacity: c.opacity, animationDuration: `${c.time}s`, animationDelay: `${c.start * c.time}s`, '--rest': `${-c.start * 100}vw` } as CSSProperties}>
          <Cloud kind={c.kind} />
        </div>
      ))}

      {[0, 1].map((i) => (
        <svg key={i} viewBox="0 -30 180 120" className={`flock absolute ${i ? 'flock-back top-[25%] w-24 lg:w-32' : 'top-[13%] w-32 lg:w-48'}`}>
          <g transform={i ? 'translate(180 0) scale(-1 1)' : undefined}>
            {FLOCK.slice(0, i ? 4 : 6).map(([x, y, size, beat]) => <Bird key={x} x={x} y={y} size={size} beat={beat} />)}
          </g>
        </svg>
      ))}
    </>
  )
}

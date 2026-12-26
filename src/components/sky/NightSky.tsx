import type { CSSProperties } from 'react'

// Fixed positions from an even spread, so the sky is the same on every visit.
const spread = (n: number, a: number, b: number) =>
  Array.from({ length: n }, (_, i) => ({ x: (i * 61.803 + a) % 100, y: (i * 38.197 + b) % 72, k: i }))

const DUST = [0, 1, 2, 3].map((layer) => spread(34, layer * 23 + 5, layer * 17 + 2))
const TINTS = ['#ffffff', '#ffe9bd', '#cfe0ff', '#ffd9c7']
const SPARKLES = spread(15, 11, 6).map((s) => ({ ...s, size: 12 + ((s.k * 7) % 5) * 5, tint: TINTS[s.k % 4]!, time: 2.6 + (s.k % 5) * 0.7 }))
const CRATERS = [[63, 58, 9], [48, 92, 13], [66, 128, 8], [38, 124, 6], [80, 152, 10], [42, 66, 5], [92, 40, 6], [58, 108, 4], [104, 165, 5], [34, 100, 4]] as const

function Sparkle({ tint, id }: { tint: string; id: number }) {
  return (
    <svg viewBox="0 0 40 40" className="w-full">
      <radialGradient id={`spark${id}`}><stop stopColor={tint} stopOpacity=".75" /><stop offset="1" stopColor={tint} stopOpacity="0" /></radialGradient>
      <circle cx="20" cy="20" r="14" fill={`url(#spark${id})`} />
      <path d="M20 0c1 13 4 17 20 20-16 3-19 7-20 20-1-13-4-17-20-20 16-3 19-7 20-20Z" fill={tint} />
      <path d="M20 10c.6 6 4 9.400 10 10-6 .6-9.400 4-10 10-.6-6-4-9.400-10-10 6-.6 9.400-4 10-10Z" fill="#fff" transform="rotate(45 20 20)" />
    </svg>
  )
}

function Moon() {
  const crescent = 'M124 186A88 88 0 1 1 124 14a72 72 0 1 0 0 172Z'
  return (
    <svg viewBox="-60 -60 320 320" className="absolute right-[-3%] top-10 w-28 lg:left-[2%] lg:right-auto lg:top-1 lg:w-60 xl:w-64">
      <defs>
        <radialGradient id="halo"><stop offset=".42" stopColor="#ffe7ae" stopOpacity=".42" /><stop offset=".65" stopColor="#c9b8ff" stopOpacity=".12" /><stop offset="1" stopColor="#c9b8ff" stopOpacity="0" /></radialGradient>
        <linearGradient id="moonlit" x1="0" y1=".2" x2="1" y2=".7"><stop stopColor="#fffbe9" /><stop offset=".55" stopColor="#fbe2a4" /><stop offset="1" stopColor="#d9ac5e" /></linearGradient>
        <radialGradient id="earthlit" cx=".62" cy=".5"><stop stopColor="#2c3670" stopOpacity=".75" /><stop offset="1" stopColor="#6473b8" stopOpacity=".45" /></radialGradient>
        <clipPath id="crescent"><path d={crescent} /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="156" fill="url(#halo)" />
      <circle cx="100" cy="100" r="88" fill="url(#earthlit)" />
      <g fill="#8d9ad0" opacity=".16"><circle cx="118" cy="72" r="15" /><circle cx="142" cy="112" r="20" /><circle cx="112" cy="134" r="10" /><circle cx="154" cy="78" r="8" /></g>
      <path d={crescent} fill="url(#moonlit)" />
      <g clipPath="url(#crescent)">
        <path d="M20 70q30 20 14 50t20 60M52 24q-6 26 8 40" stroke="#e6bf75" strokeWidth="9" fill="none" opacity=".28" strokeLinecap="round" />
        {CRATERS.map(([x, y, r]) => (
          <g key={`${x}${y}`}>
            <circle cx={x} cy={y} r={r} fill="#d9ab62" opacity=".55" />
            <circle cx={x + r * 0.16} cy={y + r * 0.16} r={r * 0.78} fill="#efcd8b" />
            <path d={`M${x - r * 0.75} ${y + r * 0.5}A${r} ${r} 0 0 0 ${x + r * 0.9} ${y + r * 0.35}`} stroke="#fff6d8" strokeWidth="1.500" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <path d="M124 14A88 88 0 1 0 124 186" fill="none" stroke="#fffdf2" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  )
}

function Lantern() {
  return (
    <svg viewBox="0 0 90 330" className="w-full">
      <radialGradient id="flame"><stop stopColor="#fff2b8" /><stop offset=".5" stopColor="#ffc65a" /><stop offset="1" stopColor="#e88a2a" /></radialGradient>
      <radialGradient id="lampglow"><stop stopColor="#ffc65a" stopOpacity=".5" /><stop offset="1" stopColor="#ffc65a" stopOpacity="0" /></radialGradient>
      <path d="M45 0v172" stroke="#d9ae5f" strokeWidth="2.500" strokeDasharray="7 3" />
      <circle cx="45" cy="242" r="45" fill="url(#lampglow)" />
      <circle cx="45" cy="178" r="6" fill="none" stroke="#d9ae5f" strokeWidth="3" />
      <path d="M45 182c3 12 20 14 24 28H21c4-14 21-16 24-28Z" fill="#b9823a" /><path d="M45 182c1 12 6 16 7 28H38c1-12 6-16 7-28Z" fill="#e2b566" />
      <rect x="17" y="209" width="56" height="7" rx="3" fill="#e2b566" />
      <path d="M22 216h46l6 34-10 26H26l-10-26Z" fill="url(#flame)" />
      <g fill="none" stroke="#8a5a22" strokeWidth="2.500"><path d="M22 216h46l6 34-10 26H26l-10-26ZM37 216l-4 34 5 26M53 216l4 34-5 26M16 250h58" /><path d="m45 226 8 12-8 12-8-12ZM45 254l6 9-6 9-6-9Z" /></g>
      <path d="M24 276h42l-7 10H31Z" fill="#b9823a" /><path d="M45 286v10" stroke="#e2b566" strokeWidth="3" /><path d="m41 296-3 24M45 296v28M49 296l3 24" stroke="#e2b566" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function NightSky() {
  return (
    <>
      {/* milky way */}
      <div className="absolute -left-1/4 top-[4%] h-[34vh] w-[150%] -rotate-12 bg-[radial-gradient(closest-side,rgb(150_140_235/.34),rgb(90_120_220/.16)_55%,transparent)]" />
      <div className="absolute left-[8%] top-[16%] h-[13vh] w-[84%] -rotate-12 bg-[radial-gradient(closest-side,rgb(255_214_190/.24),transparent)]" />

      {DUST.map((stars, layer) => (
        <svg key={layer} className="twinkle absolute inset-0 size-full" style={{ animationDelay: `${layer * -1.1}s`, animationDuration: `${3.4 + layer * 0.9}s` }}>
          {stars.map((s) => <circle key={s.k} cx={`${s.x}%`} cy={`${s.y}%`} r={0.7 + (s.k % 4) * 0.35} fill={TINTS[(s.k + layer) % 4]} />)}
        </svg>
      ))}
      {SPARKLES.map((s) => (
        <span key={s.k} className="sparkle absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, animationDuration: `${s.time}s`, animationDelay: `${s.k * -0.9}s` }}>
          <Sparkle id={s.k} tint={s.tint} />
        </span>
      ))}

      <span className="shooting" style={{ top: '9%', left: '64%' }} />
      <span className="shooting" style={{ top: '22%', left: '40%', animationDelay: '7.500s' } as CSSProperties} />

      <Moon />

      {([['30%', 62, -40, 0], ['38.500%', 50, -110, -1.4], ['45%', 40, -30, -2.3]] as const).map(([left, width, top, delay]) => (
        <span key={left} className="sway absolute hidden lg:block" style={{ left, width, top, animationDelay: `${delay}s` }}><Lantern /></span>
      ))}
    </>
  )
}

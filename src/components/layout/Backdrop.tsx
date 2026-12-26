import { useMode } from './useMode'

// Fixed star positions, so the sky looks the same on every visit.
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 61.8 + 7) % 100,
  y: (i * 37.3 + 4) % 58,
  r: 0.8 + ((i * 7) % 5) * 0.28,
  delay: (i % 9) * 0.4,
}))

function Mosque({ x, scale, tone }: { x: number; scale: number; tone: string }) {
  return (
    <g transform={`translate(${x} 282) scale(${scale})`} fill={tone}>
      <rect x="-90" y="-80" width="180" height="82" />
      <path d="M-52-80C-70-128-22-140 0-172 22-140 70-128 52-80Z" />
      <rect x="-1.500" y="-192" width="3" height="24" />
      <path d="M4-202a8 8 0 1 1-8-8 6.500 6.500 0 1 0 8 8Z" />
      <path d="M-88-80c-8-20 8-26 16-38 8 12 24 18 16 38ZM56-80c-8-20 8-26 16-38 8 12 24 18 16 38Z" />
      {[-122, 122].map((m) => (
        <g key={m} transform={`translate(${m} 0)`}>
          <rect x="-9" y="-190" width="18" height="192" />
          <rect x="-14" y="-150" width="28" height="7" rx="2" />
          <path d="M-11-190C-13-206-3-212 0-228 3-212 13-206 11-190Z" />
        </g>
      ))}
    </g>
  )
}

export function Backdrop() {
  const dark = useMode() === 'dark'
  return (
    <div aria-hidden className="fixed inset-0 overflow-hidden bg-[linear-gradient(var(--sky-1),var(--sky-2)_48%,var(--sky-3)_88%)]">
      <svg className="absolute inset-0 size-full opacity-[.09]">
        <defs>
          <pattern id="girih" width="72" height="72" patternUnits="userSpaceOnUse">
            <g fill="none" stroke={dark ? '#f0c26a' : '#0e6a54'} strokeWidth="1.200">
              <rect x="18" y="18" width="36" height="36" />
              <rect x="18" y="18" width="36" height="36" transform="rotate(45 36 36)" />
              <path d="M36 0v10.500M36 61.500V72M0 36h10.500M61.500 36H72" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#girih)" />
      </svg>

      {dark ? (
        <>
          <svg className="absolute inset-0 size-full">
            {STARS.map((s, i) => (
              <circle key={i} className="twinkle" style={{ animationDelay: `${s.delay}s` }} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff4d6" />
            ))}
          </svg>
          <svg viewBox="0 0 200 200" className="absolute left-[4%] top-20 w-24 lg:left-[7%] lg:top-24 lg:w-40">
            <radialGradient id="moonglow"><stop offset=".45" stopColor="#f7dc9c" stopOpacity=".34" /><stop offset="1" stopColor="#f7dc9c" stopOpacity="0" /></radialGradient>
            <circle className="glow" cx="100" cy="100" r="100" fill="url(#moonglow)" />
            <path d="M128 152A58 58 0 1 1 128 48a46 46 0 1 0 0 104Z" fill="#fbe3a8" />
          </svg>
        </>
      ) : (
        <>
          <svg viewBox="0 0 200 200" className="absolute left-[4%] top-20 w-28 lg:left-[7%] lg:top-24 lg:w-44">
            <radialGradient id="sunglow"><stop offset=".45" stopColor="#fff0c2" stopOpacity=".95" /><stop offset="1" stopColor="#fff0c2" stopOpacity="0" /></radialGradient>
            <circle className="glow" cx="100" cy="100" r="100" fill="url(#sunglow)" />
            <circle cx="100" cy="100" r="50" fill="#ffd98a" />
          </svg>
          <svg viewBox="0 0 400 120" className="absolute left-[24%] top-24 w-52 opacity-80 lg:w-80">
            <path d="M20 84a22 22 0 0 1 28-26 34 34 0 0 1 62-6 26 26 0 0 1 42 20 14 14 0 0 1 2 28H34a16 16 0 0 1-14-16Z" fill="#fff" />
            <path d="M262 62a16 16 0 0 1 20-18 26 26 0 0 1 46-4 20 20 0 0 1 32 16 10 10 0 0 1 0 20h-86a14 14 0 0 1-12-14Z" fill="#fff" opacity=".7" />
          </svg>
        </>
      )}

      <svg viewBox="0 0 1440 320" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[46vh] w-full lg:h-[54vh]">
        <Mosque x={1130} scale={0.85} tone="var(--far)" />
        <Mosque x={150} scale={0.62} tone="var(--far)" />
        <path d="M0 226q180-46 380-14t420-10 360 8 280-18v128H0Z" fill="var(--far)" />
        <Mosque x={560} scale={1.02} tone="var(--near)" />
        <path d="M0 262q240-34 520-12t500-8 420 2v78H0Z" fill="var(--near)" />
      </svg>
    </div>
  )
}


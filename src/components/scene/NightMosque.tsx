import { Minaret, type Stone } from './Minaret'

const MOONLIT: Stone = { light: '#7f92d6', mid: '#5b6fb8', shade: '#35468a', trim: '#e0b566', window: '#ffd67f', gold: '#ffd980' }
const LEFT = -1000
const WIDTH = 3400

function Dome({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-46 2h92v28h-92Z" fill="#5b6fb8" /><path d="M14 2h32v28H14Z" fill="#35468a" />
      <path d="M-50 2h100M-48 30h96" stroke="#e0b566" strokeWidth="4" />
      {[-36, -20, -4, 12, 28].map((w) => <path key={w} d={`M${w} 26V14q4-8 8 0v12Z`} fill="#ffd67f" />)}
      <path d="M-50 0C-76-40-46-72-24-88-10-98-3-106 0-122 3-106 10-98 24-88 46-72 76-40 50 0Z" fill="url(#dome)" />
      <path d="M-30 0C-50-40-28-76 0-116M-10 0C-20-42-10-82 0-116M10 0C20-42 10-82 0-116M30 0C50-40 28-76 0-116" fill="none" stroke="#e0b566" strokeWidth="1.800" opacity=".75" />
      <path d="M-60-26q12 12 24 0 12 12 24 0 12 12 24 0 12 12 24 0 12 12 24 0" fill="none" stroke="#e0b566" strokeWidth="2.500" />
      <path d="M-46-14C-60-44-38-66-18-82-34-58-40-36-34-8Z" fill="#c9fff0" opacity=".32" />
      <path d="M0-120v-22" stroke="#ffd980" strokeWidth="3" /><circle cy="-126" r="4.500" fill="#ffd980" /><circle cy="-135" r="3" fill="#ffd980" />
      <path d="M6-142a10 10 0 1 1-9-14 8 8 0 1 0 9 14Z" fill="#ffd980" />
    </g>
  )
}

function Palm({ x, scale, flip = 1 }: { x: number; scale: number; flip?: number }) {
  return (
    <g transform={`translate(${x} 344) scale(${scale * flip} ${scale})`}>
      <path d="M-5 0C-2-40-6-80 4-118l7 2C4-80 8-40 7 0Z" fill="#1b2a4f" />
      <path d="M-3-20l9-3M-3-38l9-3M-2-56l8-3M0-74l8-3M2-92l8-3" stroke="#3d5188" strokeWidth="2" />
      <g fill="#1f5a57">
        <path d="M6-118c-18-22-42-20-56-2 20-6 36-4 56 2ZM6-118c20-24 46-18 58 2-20-8-38-6-58-2Z" />
        <path d="M6-118c-26-4-42 14-44 36 14-18 26-28 44-36ZM6-118c26-6 44 12 48 34-16-16-30-26-48-34Z" fill="#2b7a70" />
        <path d="M6-118c-10-26-30-36-46-32 20 6 32 16 46 32ZM6-118c6-28 26-40 44-36-20 8-32 20-44 36Z" fill="#17494a" />
      </g>
      <circle cx="2" cy="-112" r="4" fill="#c97f38" /><circle cx="10" cy="-111" r="4" fill="#a9622a" />
    </g>
  )
}

/** A lit mosque under the moon, mirrored in the polished courtyard. */
export function NightMosque() {
  return (
    <g>
      <defs>
        <linearGradient id="dome" x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#6fd9c0" /><stop offset=".45" stopColor="#2a9480" /><stop offset="1" stopColor="#12504f" /></linearGradient>
        <linearGradient id="glow-arch" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff0b8" /><stop offset=".6" stopColor="#ffc864" /><stop offset="1" stopColor="#e48f3a" /></linearGradient>
        <linearGradient id="floor-night" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3b4688" /><stop offset=".07" stopColor="#1d2a5e" /><stop offset=".2" stopColor="#0f1a40" /><stop offset=".4" stopColor="#0b132c" /></linearGradient>
        <radialGradient id="warm"><stop stopColor="#ffc864" stopOpacity=".55" /><stop offset="1" stopColor="#ffc864" stopOpacity="0" /></radialGradient>
        <pattern id="arcade-night" x="0" y="256" width="44" height="80" patternUnits="userSpaceOnUse">
          <path d="M0 8h44v72H0Z" fill="#4a5da6" /><path d="M3 8 7 1l4 7M14 8l4-7 4 7M25 8l4-7 4 7M36 8l4-7 4 7" fill="#4a5da6" />
          <path d="M0 9h44M0 20h44" stroke="#e0b566" strokeWidth="2" /><path d="M0 14.500h44" stroke="#8ea1e2" strokeWidth="4" strokeDasharray="3 3" opacity=".6" />
          <path d="M6 80V52c0-12 8-16 16-24 8 8 16 12 16 24v28Z" fill="#2c3b7a" /><path d="M10 80V54c0-9 6-13 12-19 6 6 12 10 12 19v26Z" fill="url(#glow-arch)" />
          <path d="M22 35v45M10 60h24" stroke="#a8662a" strokeWidth="1.800" /><path d="M0 80V26M44 80V26" stroke="#6d80c8" strokeWidth="4" />
        </pattern>
        <g id="mosque">
          {[-520, -300, -66, 218, 420, 588, 800, 1030, 1260, 1500].map((x, i) => <Minaret key={x} x={x} y={334} scale={i % 2 ? 0.92 : 1.04} stone={MOONLIT} />)}
          {[-410, 505, 910, 1380].map((x) => <Dome key={x} x={x} y={236} scale={0.62} />)}
          {[8, 188].map((x) => <Dome key={x} x={x} y={216} scale={0.36} />)}
          <Dome x={98} y={194} scale={1} />
          <rect x={LEFT} y="256" width={WIDTH} height="80" fill="url(#arcade-night)" />
          {/* front hall and great gate */}
          <path d="M-22 336V226h240v110Z" fill="#6377c2" /><path d="M170 226h48v110h-48Z" fill="#3f5199" />
          <path d="M-26 226h248M-22 236h240" stroke="#e0b566" strokeWidth="3" /><path d="M-22 231h240" stroke="#a9b8ee" strokeWidth="4" strokeDasharray="4 4" opacity=".6" />
          {[-8, 24, 148, 180].map((x) => (
            <g key={x} transform={`translate(${x} 336)`}><path d="M0 0v-46q0-14 12-22 12 8 12 22V0Z" fill="#35468a" /><path d="M4 0v-44q0-10 8-16 8 6 8 16V0Z" fill="url(#glow-arch)" /><path d="M12-60V0M4-28h16" stroke="#a8662a" strokeWidth="1.500" /><path d="m12-88 6 7-6 7-6-7Z" fill="#e0b566" /></g>
          ))}
          <path d="M54 336V204h88v132Z" fill="#7f92d6" /><path d="M54 204h88M58 210h80v126" fill="none" stroke="#e0b566" strokeWidth="3" /><path d="M60 214v122M136 214v122" stroke="#2a9480" strokeWidth="5" strokeDasharray="5 3" />
          <path d="M68 336v-60c0-22 14-32 30-46 16 14 30 24 30 46v60Z" fill="#2c3b7a" /><path d="M75 336v-56c0-18 11-26 23-38 12 12 23 20 23 38v56Z" fill="url(#glow-arch)" />
          <path d="M86 336v-34q12-14 24 0v34Z" fill="#7a4220" /><path d="M98 296v40M75 286h46M98 242v44M86 254v32M110 254v32" stroke="#a8662a" strokeWidth="1.800" />
          <circle cx="98" cy="272" r="8" fill="none" stroke="#a8662a" strokeWidth="1.800" />
        </g>
      </defs>

      <path d={`M${LEFT} 340V250q160-60 300-18t300-28 280 22 320-40 300 30 330-36 320 40 300-20 250 22V340Z`} fill="#2b3672" />
      <path d={`M${LEFT} 340V286q200-40 420-10t420-22 420 18 460-26 420 22 460-22 300 16V340Z`} fill="#222c62" />
      <use href="#mosque" />
      <Palm x={-112} scale={0.95} /><Palm x={-150} scale={0.7} flip={-1} /><Palm x={470} scale={0.8} /><Palm x={640} scale={1} flip={-1} />

      <rect x={LEFT} y="335" width={WIDTH} height="2600" fill="url(#floor-night)" />
      <use href="#mosque" transform="matrix(1 0 0 -.62 0 543)" opacity=".2" />
      <g stroke="#8b9be0" fill="none" opacity=".2">
        {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M${98 + (i - 15) * 42} 336 ${98 + (i - 15) * 230} 900`} strokeWidth="1.500" />)}
        {[344, 356, 373, 397, 431, 479, 545, 640].map((y) => <path key={y} d={`M${LEFT} ${y}h${WIDTH}`} strokeWidth="1.500" />)}
      </g>
      <ellipse cx="98" cy="350" rx="150" ry="24" fill="url(#warm)" />
      <ellipse cx="505" cy="346" rx="120" ry="16" fill="url(#warm)" />
    </g>
  )
}

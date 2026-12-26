import { Minaret, type Stone } from './Minaret'

const MARBLE: Stone = { light: '#fdf8ee', mid: '#efe5d4', shade: '#d3c3ab', trim: '#b79f7d', window: '#8f7a62', gold: '#d9a336' }
const LEFT = -1000
const WIDTH = 3400
const PILGRIMS = [
  [-88, 12, 1], [-70, 20, 0], [-52, 15, 1], [-34, 24, 1], [-14, 20, 0], [4, 26, 1], [22, 21, 1], [40, 26, 0],
  [58, 19, 1], [76, 23, 1], [92, 13, 0], [-98, 2, 1], [104, 3, 1], [-116, 9, 0], [120, 15, 1],
] as const

/** Al-Masjid al-Haram in the morning: the Kaaba, the arcades, minarets and the hills of Makkah. */
export function Makkah() {
  return (
    <g>
      <defs>
        <linearGradient id="hill-a" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c7a78c" /><stop offset="1" stopColor="#e6cfb4" /></linearGradient>
        <linearGradient id="hill-b" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#a98263" /><stop offset="1" stopColor="#d2b291" /></linearGradient>
        <linearGradient id="floor-day" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e4d8c5" /><stop offset=".12" stopColor="#f7f1e6" /><stop offset=".4" stopColor="#f3e7cf" /></linearGradient>
        <pattern id="arcade-day" x="0" y="238" width="44" height="98" patternUnits="userSpaceOnUse">
          <path d="M0 10h44v88H0Z" fill="#f4ebdc" />
          <path d="M2 10V4h7v6M13 10V4h7v6M24 10V4h7v6M35 10V4h7v6" fill="#f4ebdc" />
          <path d="M0 11h44M0 47h44" stroke="#c7b08e" strokeWidth="2.500" /><path d="M0 15h44M0 51h44" stroke="#fffaf0" strokeWidth="2" />
          <path d="M5 45V29q0-5 4-8 4 3 4 8v16ZM18 45V29q0-5 4-8 4 3 4 8v16ZM31 45V29q0-5 4-8 4 3 4 8v16Z" fill="#a8927a" />
          <path d="M7 98V72C7 62 14 58 22 54c8 4 15 8 15 18v26Z" fill="#8f7a64" /><path d="M7 98V72C7 62 14 58 22 54c-4 5-9 9-9 19v25Z" fill="#75624f" />
          <path d="M5 98V72C5 60 13 56 22 51c9 5 17 9 17 21v26" fill="none" stroke="#cdb48f" strokeWidth="2" />
          <path d="M0 98V60M44 98V60" stroke="#ddccb2" strokeWidth="5" />
          <path d="M22 60v8" stroke="#d9a336" strokeWidth="1" /><circle cx="22" cy="70" r="2.200" fill="#ffe6a4" />
        </pattern>
      </defs>

      <path d={`M${LEFT} 340V232l90-52 70 30 96-74 84 52 70-40 110 76 96-62 82 30 92-70 104 72 90-34 120 40 96-62 96 58 110-70 120 66 110-30 130 44 120-62 130 60 110-40 134 50V340Z`} fill="url(#hill-a)" />
      <path d={`M${LEFT} 340V276l120-46 96 34 110-62 90 48 84-22 80 34 120-58 70 30 90-36 110 52 120-40 96 40 130-52 110 44 120-34 130 50 120-46 140 40 130-36 150 46 84-20V340Z`} fill="url(#hill-b)" />
      <path d="m-88 182 30 44-20 40M206 150l22 50-14 34M-694 136l26 52-18 40M620 148l24 44-16 38M-584 202l20 30M-184 222l24 30M96 220l20 26M424 210l22 34M868 212l20 30" fill="none" stroke="#8d6a4e" strokeWidth="3" strokeLinecap="round" opacity=".35" />

      {[-560, -330, -118, 196, 402, 560, 780, 1010, 1240, 1480].map((x, i) => <Minaret key={x} x={x} y={312} scale={i % 2 ? 0.94 : 0.82} stone={MARBLE} />)}
      <rect x={LEFT} y="238" width={WIDTH} height="98" fill="url(#arcade-day)" />
      {/* gate with two short towers */}
      <g transform="translate(482 336)">
        <path d="M-48 0v-112h96V0Z" fill="#fbf4e8" /><path d="M30-112h18V0H30Z" fill="#dccbb1" />
        <path d="M-52-112h104M-48-104h96" stroke="#b79f7d" strokeWidth="3" />
        <path d="M-32 0v-52c0-20 16-28 32-40 16 12 32 20 32 40V0Z" fill="#c9b390" /><path d="M-24 0v-48c0-16 12-22 24-32 12 10 24 16 24 32V0Z" fill="#6f5c4a" />
        <path d="M-24-44h48M-12-68v68M0-80V0M12-68v68" stroke="#d9a336" strokeWidth="1.500" opacity=".75" />
        {[-42, 34].map((x) => <path key={x} d={`M${x}-14v-24q4-7 8 0v24ZM${x}-58v-24q4-7 8 0v24Z`} fill="#a8927a" />)}
      </g>

      {/* marble floor */}
      <rect x={LEFT} y="335" width={WIDTH} height="2600" fill="url(#floor-day)" />
      <g stroke="#cdb99b" fill="none" opacity=".55">
        {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M${95 + (i - 15) * 42} 336 ${95 + (i - 15) * 230} 900`} strokeWidth="1.500" />)}
        {[344, 356, 373, 397, 431, 479, 545, 640].map((y) => <path key={y} d={`M${LEFT} ${y}h${WIDTH}`} strokeWidth="1.500" />)}
      </g>
      <g fill="none" stroke="#b89a6c" opacity=".5" transform="translate(98 352)"><ellipse rx="108" ry="17" strokeWidth="2" /><ellipse rx="150" ry="26" strokeWidth="1.500" /><ellipse rx="204" ry="38" strokeWidth="1.500" /></g>

      {/* the Kaaba */}
      <g transform="translate(95 350) scale(1.080)">
        <ellipse cx="4" cy="4" rx="82" ry="11" fill="#6b5a45" opacity=".28" />
        <path d="M-62-3 22 13 68-3v5L22 19-62 3Z" fill="#fffaf0" /><path d="M22 13 68-3v5L22 19Z" fill="#d8cab2" />
        <path d="m-57-5 79 14v-107l-79-9Z" fill="#1b1a1d" /><path d="m22 9 41-14v-102l-41 9Z" fill="#0d0d0f" />
        <path d="m-57-107 79 9 41-9-76-7Z" fill="#4a453e" /><path d="m-57-107 79 9 41-9" fill="none" stroke="#6d665b" strokeWidth="1.500" />
        <path d="M-45-104V-4M-32-103V-2M-19-101V0M-6-100V3M7-99V5M33-100V4M43-102V1M53-105v102" stroke="#fff" strokeWidth="1" opacity=".07" />
        {/* gold band */}
        <path d="m-57-84 79 10v13l-79-10Z" fill="#c9962f" /><path d="m22-74 41-10v13L22-61Z" fill="#9c7122" />
        <path d="m-57-80 79 10M-57-75l79 10" stroke="#f7dd94" strokeWidth="1.300" strokeDasharray="5 2 2 2" /><path d="m22-70 41-10M22-65l41-10" stroke="#e2bd69" strokeWidth="1.300" strokeDasharray="4 2 2 2" />
        {[-49, -30, -11, 8].map((x) => <path key={x} transform={`translate(${x} ${-58 + (x + 57) * 0.127})`} d="m0-4 5 4.600-5 5-5-5Z" fill="#c9962f" />)}
        {/* door */}
        <path d="m-1-46 17 2.500V-4L-1-7Z" fill="#8f6620" /><path d="m1-44 13 2V-6L1-8.500Z" fill="#e0b048" />
        <path d="M7.500-43v35.500M1-32l13 2M1-20l13 2" stroke="#8f6620" strokeWidth="1.300" />
        <circle cx="21.500" cy="-8" r="3.200" fill="#d9dde2" /><circle cx="21.500" cy="-8" r="1.500" fill="#17161a" />
      </g>
      <g transform="translate(98 352)">
        {PILGRIMS.map(([x, y, white]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M-3.200 0v-7q0-4 3.200-4t3.200 4v7Z" fill={white ? '#fffdf8' : '#3f4650'} stroke="#b9a68a" strokeWidth=".6" />
            <circle cy="-13" r="2.300" fill={white ? '#a9744d' : '#3f4650'} />
          </g>
        ))}
      </g>
    </g>
  )
}

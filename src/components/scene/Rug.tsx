import type { ReactNode } from 'react'

/** A round woven rug, drawn flat and then laid down in perspective. */
const ring = (n: number, draw: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(i * 360) / n})`}>{draw(i)}</g>)

const EMERALD = '#0d5a49'
const DEEP = '#083f35'
const RED = '#8f2b2b'
const CREAM = '#f7e6bf'
const GOLD = '#e0ad4b'

/** The pattern alone, seen from above, 306 units from the middle to the fringe */
export function RugTop() {
  return (
    <g>
      {/* fringe */}
      <circle r="306" fill="none" stroke={CREAM} strokeWidth="18" strokeDasharray="4 4" />
      <circle r="300" fill={RED} />
      <circle r="293" fill="none" stroke={GOLD} strokeWidth="5" />
      {/* outer border: arches and flowers */}
      {ring(28, (i) => (
        <>
          <path d="M-26-262Q-24-284 0-291 24-284 26-262Z" fill={i % 2 ? DEEP : '#6d1f22'} stroke={GOLD} strokeWidth="3" />
          <path d="M0-285c7 6 7 12 0 18-7-6-7-12 0-18ZM-15-270q8-6 13 2-9 4-13-2ZM15-270q-8-6-13 2 9 4 13-2Z" fill={CREAM} />
        </>
      ))}
      <circle r="258" fill={CREAM} /><circle r="251" fill={EMERALD} />
      {/* running vine */}
      <circle r="238" fill="none" stroke={GOLD} strokeWidth="2.500" />
      {ring(36, (i) => <path d={i % 2 ? 'M0-238q12-12 20-2-8 8-20 2Z' : 'M0-238q12 12 20 2-8-8-20-2Z'} fill={i % 2 ? CREAM : GOLD} />)}
      <circle r="222" fill={GOLD} /><circle r="217" fill={DEEP} />
      {/* main field: sixteen petals */}
      {ring(16, (i) => (
        <>
          <path d="M0-92C-34-130-40-172 0-212 40-172 34-130 0-92Z" fill={i % 2 ? RED : EMERALD} stroke={GOLD} strokeWidth="4" />
          <path d="M0-116C-16-138-18-162 0-186 18-162 16-138 0-116Z" fill={CREAM} />
          <path d="M0-130C-8-142-8-156 0-170 8-156 8-142 0-130Z" fill={i % 2 ? EMERALD : RED} />
        </>
      ))}
      {ring(16, () => <circle transform="rotate(11.250)" cy="-203" r="6" fill={GOLD} />)}
      {/* centre star */}
      <circle r="104" fill={CREAM} /><circle r="98" fill={RED} />
      <g fill={EMERALD} stroke={GOLD} strokeWidth="4"><rect x="-66" y="-66" width="132" height="132" /><rect x="-66" y="-66" width="132" height="132" transform="rotate(45)" /></g>
      {ring(8, () => <path d="M0-26C-14-44-12-58 0-74 12-58 14-44 0-26Z" fill={CREAM} />)}
      <circle r="22" fill={GOLD} /><circle r="12" fill={RED} />
    </g>
  )
}

export function Rug() {
  return (
    <g>
      <ellipse cx="300" cy="514" rx="318" ry="63" fill="#000" opacity=".2" />
      <g transform="translate(300 507) scale(1 .195)">
        <RugTop />
      </g>
      {/* thickness at the near edge */}
      <path d="M-6 507a306 60 0 0 0 612 0v5a306 60 0 0 1-612 0Z" fill="#5a1719" />
    </g>
  )
}

import type { ReactNode } from 'react'
import type { CategoryId } from '../../lib/categories'

/** Every item is drawn in a 120 x 84 box and stands on y = 82. */
function Bar({ x, y, top, front, side }: { x: number; y: number; top: string; front: string; side: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 24 6 8h34l6 16Z" fill={front} />
      <path d="M6 8 13 0h32l-5 8Z" fill={top} />
      <path d="M40 8 45 0l8 17-7 7Z" fill={side} />
    </g>
  )
}
const Bars = ({ c }: { c: [string, string, string] }) => (
  <>
    {([[4, 58], [60, 58], [32, 33]] as const).map(([x, y]) => (
      <Bar key={x} x={x} y={y} top={c[0]} front={c[1]} side={c[2]} />
    ))}
  </>
)

const ART: Record<CategoryId, ReactNode> = {
  gold: (
    <>
      <Bars c={['#ffe79a', '#f2b93b', '#c98a1c']} />
      <circle cx="58" cy="19" r="13" fill="none" stroke="#e0a02a" strokeWidth="6" />
      <path d="m58-1 6 6-6 7-6-7Z" fill="#fff3c9" stroke="#c98a1c" strokeWidth="1.500" />
    </>
  ),
  silver: (
    <>
      <Bars c={['#f7f9fc', '#c3ccd9', '#8f9bb0']} />
      <g fill="#dfe5ee" stroke="#8f9bb0" strokeWidth="2">
        <ellipse cx="60" cy="27" rx="17" ry="6" /><ellipse cx="60" cy="21" rx="17" ry="6" />
      </g>
    </>
  ),
  cash: (
    <>
      {([[8, 56], [16, 32], [10, 8]] as const).map(([x, y]) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <rect width="94" height="26" rx="4" fill="#3f9d74" />
          <path d="M0 18h94v4a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4Z" fill="#2b7a58" />
          <path d="M4 6h86M4 11h86" stroke="#8fd3b1" strokeWidth="1.500" />
          <rect x="35" width="24" height="26" fill="#fff4d6" />
          <text x="47" y="19" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1f6447">৳</text>
        </g>
      ))}
    </>
  ),
  bank: (
    <>
      <rect x="16" y="4" width="88" height="72" rx="10" fill="#5b6f95" />
      <rect x="24" y="12" width="72" height="56" rx="6" fill="#8295bb" />
      <path d="M26 76h14v6H26ZM80 76h14v6H80Z" fill="#3c4c6d" />
      <circle cx="60" cy="40" r="18" fill="#46587d" />
      <g stroke="#f2c66d" strokeWidth="4" strokeLinecap="round"><path d="M60 26v28M46 40h28" /></g>
      <circle cx="60" cy="40" r="6" fill="#f2c66d" />
    </>
  ),
  certificates: (
    <>
      <rect x="26" y="4" width="78" height="66" rx="4" fill="#dcc894" transform="rotate(5 65 37)" />
      <rect x="16" y="8" width="80" height="74" rx="4" fill="#fffaf0" stroke="#b98f3e" strokeWidth="2.500" />
      <path d="M28 24h56M28 35h56M28 46h34" stroke="#b7a986" strokeWidth="4" strokeLinecap="round" />
      <path d="m70 62-5 18 11-5 11 5-5-18Z" fill="#b2402f" />
      <circle cx="76" cy="58" r="12" fill="#d5573f" /><circle cx="76" cy="58" r="6" fill="#ffd9a8" />
    </>
  ),
  funds: (
    <>
      <path d="M32 20h56c8 10 12 20 12 34 0 18-10 28-24 28H44C30 82 20 72 20 54c0-14 4-24 12-34Z" fill="#a9d8d8" opacity=".9" />
      <path d="M24 50h72c2 20-6 28-20 28H44c-14 0-22-8-20-28Z" fill="#e9a92f" />
      {[38, 58, 78, 48, 68].map((x, i) => (
        <circle key={x} cx={x} cy={i > 2 ? 46 : 58} r="10" fill="#ffd66e" stroke="#c98a1c" strokeWidth="2" />
      ))}
      <rect x="30" y="8" width="60" height="13" rx="5" fill="#0e6a54" />
      <path d="M36 32c-5 8-7 15-7 23" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />
    </>
  ),
  lent: (
    <>
      <rect x="10" y="18" width="100" height="64" rx="6" fill="#f0dcb4" />
      <path d="m12 78 38-32h20l38 32" fill="#e2c792" />
      <path d="M10 24q0-6 6-6h88q6 0 6 6L66 56q-6 5-12 0Z" fill="#fbeccd" stroke="#cda968" strokeWidth="2" />
      <circle cx="60" cy="52" r="13" fill="#b2402f" />
      <path d="M65 58a8 8 0 1 1 0-12 6 6 0 1 0 0 12Z" fill="#ffd9a8" />
    </>
  ),
  business: (
    <>
      {([[4, 42], [62, 42], [33, 1]] as const).map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect width="54" height="40" rx="3" fill="#c78d4e" />
          <path d="M2 10h50M2 30h50" stroke="#9c6630" strokeWidth="3" />
          <path d="m6 34 42-28" stroke="#9c6630" strokeWidth="4" />
          <rect x="1.500" y="1.500" width="51" height="37" rx="2" fill="none" stroke="#855221" strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  shares: (
    <>
      <rect x="8" y="74" width="104" height="8" rx="4" fill="#46587d" />
      {([[16, 24, '#6bbf9b'], [42, 36, '#3f9d74'], [68, 48, '#2b7a58']] as const).map(([x, h, c]) => (
        <rect key={x} x={x} y={74 - h} width="19" height={h} rx="4" fill={c} />
      ))}
      <path d="m18 38 22-14 16 6 38-22" fill="none" stroke="#e9a92f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m84 2 20-1-9 18Z" fill="#e9a92f" />
    </>
  ),
  property: (
    <>
      <rect x="22" y="10" width="54" height="72" rx="4" fill="#e8b98d" />
      <path d="M17 14 49-2l32 16Z" fill="#b2573f" />
      {[24, 42].flatMap((y) => [30, 54].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="14" height="12" rx="2" fill="#fff1c4" />))}
      <path d="M41 82V66q8-9 16 0v16Z" fill="#7c4a2d" />
      <path d="M78 34 92 44" stroke="#8a5f12" strokeWidth="2.500" />
      <path d="m86 44 14-4 14 16-15 15-15-15Z" fill="#0e6a54" />
      <circle cx="93" cy="48" r="3" fill="#fff" />
      <text x="100" y="63" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">৳</text>
    </>
  ),
}

export const ItemArt = ({ id }: { id: CategoryId }) => <>{ART[id]}</>

export interface Stone { light: string; mid: string; shade: string; trim: string; window: string; gold: string }

/** A tall minaret, 270 units high. Its foot is at (0, 0). */
export function Minaret({ x, y = 336, scale = 1, stone }: { x: number; y?: number; scale?: number; stone: Stone }) {
  const s = stone
  const balcony = (top: number, half: number) => (
    <g transform={`translate(0 ${top})`}>
      <path d={`M${-half + 4} 14 ${-half} 6H${half}L${half - 4} 14Z`} fill={s.shade} />
      <path d={`M${-half} 6h${half * 2}`} stroke={s.trim} strokeWidth="3" />
      <path d={`M${-half + 1}-3h${half * 2 - 2}`} stroke={s.trim} strokeWidth="2" />
      <path d={`M${-half + 2} 2h${half * 2 - 4}`} stroke={s.trim} strokeWidth="8" strokeDasharray="1.500 2.500" opacity=".8" />
    </g>
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-14 0v-74h28V0Z" fill={s.mid} /><path d="M4-74h10V0H4Z" fill={s.shade} />
      <path d="M-16-74h32M-16-6h32" stroke={s.trim} strokeWidth="4" />
      <path d="M-7-14v-30q7-13 14 0v30Z" fill={s.window} /><path d="M-9-52h18v-10H-9Z" fill="none" stroke={s.trim} strokeWidth="1.500" />
      <path d="M-10-76v-66h20v66Z" fill={s.light} /><path d="M3-76v-66h7v66Z" fill={s.shade} />
      <path d="M-10-88 10-98M-10-102l20-10M-10-116l20-10" stroke={s.trim} strokeWidth="1.500" opacity=".7" />
      <path d="M-2.500-84v-10q2.500-5 5 0v10ZM-2.500-122v-10q2.500-5 5 0v10Z" fill={s.window} />
      {balcony(-150, 16)}
      <path d="M-7.500-154v-46h15v46Z" fill={s.light} /><path d="M2.500-154v-46h5v46Z" fill={s.shade} />
      <path d="M-2.500-162v-16q2.500-6 5 0v16Z" fill={s.window} />
      {balcony(-206, 12)}
      <path d="M-6-210v-22M-2-210v-22M2-210v-22M6-210v-22" stroke={s.mid} strokeWidth="2.200" /><path d="M-4-210h8v-20h-8Z" fill={s.window} opacity=".75" />
      <path d="M-8-231h16v-4H-8Z" fill={s.trim} />
      <path d="M-7-235c-4-9 5-13 7-26 2 13 11 17 7 26Z" fill={s.mid} /><path d="M0-261c2 13 11 17 7 26H2Z" fill={s.shade} />
      <path d="M0-260v-10" stroke={s.gold} strokeWidth="1.800" /><circle cy="-263" r="2.200" fill={s.gold} />
      <path d="M3-270a5 5 0 1 1-4-7 4 4 0 1 0 4 7Z" fill={s.gold} />
    </g>
  )
}

import { create } from 'zustand'
import { hijri, today } from '../lib/dates'
import type { PaymentRecord } from '../lib/records'
import { useAccount } from './account'

export type Phase = 'idle' | 'giving' | 'quiet' | 'barakah' | 'verse'

/** How long each part of the giving moment lasts, in milliseconds. The verse stays until the user goes on. */
export const TIMING = { giving: 4200, quiet: 2000, barakah: 5200 } as const

export interface Moment { amount: number; before: number }

interface Giving {
  /** Payments of a guest. They live in memory only. */
  payments: PaymentRecord[]
  phase: Phase
  moment: Moment | null
  /** Changes with every new start, so a replay begins from zero */
  run: number
  sound: boolean
  editing: PaymentRecord | null
  clearPayments: () => void
  pay: (payment: Omit<PaymentRecord, 'id'>) => void
  play: (moment: Moment) => void
  setPhase: (phase: Phase) => void
  finish: () => void
  setSound: (sound: boolean) => void
  edit: (payment: PaymentRecord | null) => void
  reset: () => void
}

let next = 0
export const useGiving = create<Giving>()((set) => ({
  payments: [],
  phase: 'idle',
  moment: null,
  run: 0,
  sound: false,
  editing: null,
  clearPayments: () => set({ payments: [] }),
  pay: (payment) => set((s) => ({ payments: [...s.payments, { ...payment, id: `guest-${next++}` }] })),
  play: (moment) => set((s) => ({ moment, phase: 'giving', run: s.run + 1 })),
  setPhase: (phase) => set({ phase }),
  finish: () => set({ phase: 'idle', moment: null }),
  setSound: (sound) => set({ sound }),
  edit: (editing) => set({ editing }),
  reset: () => set({ payments: [], phase: 'idle', moment: null, editing: null }),
}))

/** Payments of this Hijri year: from the account when signed in, else those entered on this page */
export function useYearPayments() {
  const signedIn = useAccount((s) => s.status === 'in')
  const saved = useAccount((s) => s.payments)
  const guest = useGiving((s) => s.payments)
  const year = hijri(today()).year
  return (signedIn ? [...guest, ...saved] : guest).filter((p) => p.hijriYear === year)
}

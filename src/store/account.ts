import { create } from 'zustand'
import { hasAccounts } from '../cloud/config'
import type { CalculationRecord, PaymentRecord } from '../lib/records'
import { useCalculation } from './calculation'

type Cloud = typeof import('../cloud/firebase')
type Problem = 'signIn' | 'popup' | 'read' | 'save' | 'load'

interface Account {
  /** off: accounts are not set up. checking: looking for an earlier sign-in. */
  status: 'off' | 'checking' | 'out' | 'in'
  uid: string | null
  name: string
  calculations: CalculationRecord[]
  payments: PaymentRecord[]
  ready: boolean
  problem: Problem | null
  signIn: (lang: string) => Promise<void>
  signOut: () => Promise<void>
  saveCalculation: (record: Omit<CalculationRecord, 'id'>, id: string | null) => Promise<string | null>
  savePayment: (record: Omit<PaymentRecord, 'id'>, id: string | null) => Promise<string | null>
  removeCalculation: (id: string) => Promise<void>
  removePayment: (id: string) => Promise<void>
  removeAll: () => Promise<boolean>
  clearProblem: () => void
}

let loading: Promise<Cloud> | undefined
const cloud = () => (loading ??= import('../cloud/firebase').catch((error) => { loading = undefined; throw error }))
let stop: (() => void)[] = []
const EMPTY = { uid: null, name: '', calculations: [], payments: [], ready: false }

export const useAccount = create<Account>()((set, get) => {
  /** Runs one cloud action for the signed-in user, and turns a failure into a message. */
  const attempt = async <T,>(problem: Problem, work: (c: Cloud, uid: string) => Promise<T>): Promise<T | null> => {
    const { uid } = get()
    if (!uid) return null
    set({ problem: null })
    try {
      return await work(await cloud(), uid)
    } catch {
      set({ problem })
      return null
    }
  }

  /**
   * Firestore shows a change at once and sends it when it can, even after being offline.
   * If the server refuses, it puts the old data back and the user is told.
   */
  const later = (work: Promise<unknown>) => { work.catch(() => set({ problem: 'save' })) }

  return {
    status: hasAccounts ? 'checking' : 'off',
    ...EMPTY,
    problem: null,
    signIn: async (lang) => {
      set({ problem: null })
      try {
        await (await cloud()).signIn(lang)
      } catch (error) {
        const code = (error as { code?: string }).code
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return
        set({ problem: code === 'auth/popup-blocked' ? 'popup' : 'signIn' })
      }
    },
    signOut: async () => { await (await cloud()).leave() },
    saveCalculation: (record, id) => attempt('save', async (c, uid) => {
      const key = id ?? c.newId(uid, 'calculations')
      later(c.saveRecord(uid, 'calculations', { ...record, id: key }))
      return key
    }),
    savePayment: (record, id) => attempt('save', async (c, uid) => {
      const key = id ?? c.newId(uid, 'payments')
      later(c.saveRecord(uid, 'payments', { ...record, id: key }))
      return key
    }),
    removeCalculation: async (id) => { await attempt('save', async (c, uid) => later(c.removeRecord(uid, 'calculations', id))) },
    removePayment: async (id) => { await attempt('save', async (c, uid) => later(c.removeRecord(uid, 'payments', id))) },
    removeAll: async () => (await attempt('save', async (c, uid) => { await c.removeEverything(uid); return true })) ?? false,
    clearProblem: () => set({ problem: null }),
  }
})

/** Looks for an earlier sign-in, once, after the page has loaded. */
export async function startAccounts() {
  if (!hasAccounts) return
  const set = useAccount.setState
  try {
    const c = await cloud()
    c.watchUser((user) => {
      stop.forEach((end) => end())
      stop = []
      // A record id belongs to one account, so it is dropped when the account changes.
      if (useAccount.getState().uid !== null && useAccount.getState().uid !== user?.uid) useCalculation.getState().forgetSaved()
      if (!user) return set({ ...EMPTY, status: 'out' })
      set({ ...EMPTY, status: 'in', uid: user.uid, name: user.name })
      const arrived = new Set<string>()
      const got = (kind: string) => { arrived.add(kind); if (arrived.size === 2) set({ ready: true }) }
      const fail = () => set({ problem: 'read', ready: true })
      stop = [
        c.watchRecords(user.uid, 'calculations', (r) => { set({ calculations: r as CalculationRecord[] }); got('c') }, fail),
        c.watchRecords(user.uid, 'payments', (r) => { set({ payments: r as PaymentRecord[] }); got('p') }, fail),
      ]
    })
  } catch {
    set({ status: 'out', problem: 'load' })
  }
}

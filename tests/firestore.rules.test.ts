/**
 * Checks the security rules against the Firestore emulator (needs Java 21 or newer): npm run test:rules
 */
import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import { DEFAULT_PRICES } from '../src/config/prices'

let env: RulesTestEnvironment
beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-zakat', firestore: { rules: readFileSync('firestore.rules', 'utf8') } })
})
beforeEach(() => env.clearFirestore())
afterAll(() => env.cleanup())

const as = (uid: string) => env.authenticatedContext(uid).firestore()
const payment = () => ({ date: '2026-12-26', hijriYear: 1448, amount: 5_000, recipient: 'Neighbour', updatedAt: serverTimestamp() })
const calculation = () => ({
  date: '2026-12-26', hijriYear: 1448, updatedAt: serverTimestamp(),
  input: { picked: ['cash'], amounts: { inHand: 500_000 }, lots: { gold: [], silver: [] }, prices: DEFAULT_PRICES, yearType: 'lunar', instalments: 'year', yearComplete: true },
  totals: { wealth: 500_000, debts: 0, net: 500_000, zakat: 12_500 },
})

describe('firestore rules', () => {
  it('lets a user write, read and delete their own records', async () => {
    const mine = as('amina')
    await assertSucceeds(setDoc(doc(mine, 'users/amina/payments/a'), payment()))
    await assertSucceeds(setDoc(doc(mine, 'users/amina/calculations/a'), calculation()))
    await assertSucceeds(getDoc(doc(mine, 'users/amina/calculations/a')))
    await assertSucceeds(deleteDoc(doc(mine, 'users/amina/payments/a')))
  })
  it('keeps everyone else out', async () => {
    await assertFails(getDoc(doc(as('karim'), 'users/amina/payments/a')))
    await assertFails(setDoc(doc(as('karim'), 'users/amina/payments/a'), payment()))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/amina/payments/a')))
  })
  it('refuses broken or extra fields', async () => {
    const at = doc(as('amina'), 'users/amina/payments/a')
    await assertFails(setDoc(at, { ...payment(), amount: -1 }))
    await assertFails(setDoc(at, { ...payment(), amount: '5000' }))
    await assertFails(setDoc(at, { ...payment(), recipient: 'x'.repeat(81) }))
    await assertFails(setDoc(at, { ...payment(), date: 'yesterday' }))
    await assertFails(setDoc(at, { ...payment(), admin: true }))
    const calc = doc(as('amina'), 'users/amina/calculations/a')
    await assertFails(setDoc(calc, { ...calculation(), totals: { wealth: 1, debts: 0, net: 5, zakat: 0 } }))
    await assertFails(setDoc(calc, { ...calculation(), input: { ...calculation().input, yearType: 'other' } }))
  })
  it('closes every other place', async () => {
    await assertFails(setDoc(doc(as('amina'), 'users/amina'), { name: 'x' }))
    await assertFails(setDoc(doc(as('amina'), 'public/x'), { a: 1 }))
  })
})

import { initializeApp } from 'firebase/app'
import { browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, initializeAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { collection, deleteDoc, doc, getDocs, getFirestore, onSnapshot, orderBy, query, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore'
import type { CalculationRecord, PaymentRecord } from '../lib/records'
import { firebaseConfig } from './config'

// Loaded only when accounts are set up, in its own file. No analytics is used.
const app = initializeApp(firebaseConfig)
const auth = initializeAuth(app, { persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver })
const db = getFirestore(app)

type Kind = 'calculations' | 'payments'
export interface User { uid: string; name: string }

export const watchUser = (tell: (user: User | null) => void) =>
  onAuthStateChanged(auth, (user) => tell(user ? { uid: user.uid, name: user.displayName ?? user.email ?? '' } : null))

export async function signIn(lang: string) {
  auth.languageCode = lang
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  await signInWithPopup(auth, provider)
}
export const leave = () => signOut(auth)

const place = (uid: string, kind: Kind) => collection(db, 'users', uid, kind)

export function watchRecords(uid: string, kind: Kind, tell: (records: unknown[]) => void, fail: (error: Error) => void) {
  return onSnapshot(query(place(uid, kind), orderBy('date', 'desc')), (found) => tell(found.docs.map((d) => ({ ...d.data(), id: d.id }))), fail)
}

export const newId = (uid: string, kind: Kind) => doc(place(uid, kind)).id

export function saveRecord(uid: string, kind: Kind, record: CalculationRecord | PaymentRecord) {
  const { id, ...data } = record
  return setDoc(doc(place(uid, kind), id), { ...data, updatedAt: serverTimestamp() })
}
export const removeRecord = (uid: string, kind: Kind, id: string) => deleteDoc(doc(place(uid, kind), id))

export async function removeEverything(uid: string) {
  for (const kind of ['calculations', 'payments'] as const) {
    const all = (await getDocs(place(uid, kind))).docs
    for (let i = 0; i < all.length; i += 400) {
      const batch = writeBatch(db)
      all.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
      await batch.commit()
    }
  }
}

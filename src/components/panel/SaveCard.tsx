import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '../../store/account'
import { toRecord, useCalculation, useResult } from '../../store/calculation'
import { useGiving } from '../../store/giving'

/** Something on this page is not in the account yet */
export function useUnsaved() {
  const { savedId, changed } = useCalculation()
  const guest = useGiving((s) => s.payments.length)
  const total = useResult().total
  return (total > 0 && (savedId === null || changed)) || guest > 0
}

/** Saves the current calculation, or changes the record it was opened from. Payments entered as a guest go with it. */
export async function saveCurrent() {
  const { payments, clearPayments } = useGiving.getState()
  clearPayments()
  for (const { id: _, ...payment } of payments) await useAccount.getState().savePayment(payment, null)
  const { savedId, changed } = useCalculation.getState()
  if (savedId && !changed) return
  const record = toRecord()
  const id = await useAccount.getState().saveCalculation(record, savedId)
  if (id) useCalculation.getState().markSaved(id, record.date)
}

export function Problem() {
  const { t } = useTranslation()
  const problem = useAccount((s) => s.problem)
  return <p role="alert" className="mt-2 text-[15px] font-semibold text-warn empty:hidden">{problem ? t(`problem.${problem}`) : ''}</p>
}

export function SignInButton({ quiet }: { quiet?: boolean }) {
  const { t, i18n } = useTranslation()
  const signIn = useAccount((s) => s.signIn)
  return <button type="button" className={`btn ${quiet ? 'btn-quiet' : 'btn-main'}`} onClick={() => signIn(i18n.language)}>{t('account.signIn')}</button>
}

/** Shown only when accounts are set up. */
export function SaveCard() {
  const { t } = useTranslation()
  const status = useAccount((s) => s.status)
  const savedId = useCalculation((s) => s.savedId)
  const unsaved = useUnsaved()
  if (status === 'off' || status === 'checking') return null
  const saved = !unsaved

  return (
    <section className="mt-6 rounded-2xl border border-line p-4">
      {status === 'out' ? (
        <>
          <p className="mb-3 text-[15px] text-muted">{t('account.why')}</p>
          <SignInButton quiet />
        </>
      ) : (
        <button type="button" className="btn btn-quiet" disabled={saved} onClick={saveCurrent}>
          {saved && <Check aria-hidden className="size-5" />}
          {t(saved ? 'account.saved' : savedId ? 'account.update' : 'account.save')}
        </button>
      )}
      <Problem />
    </section>
  )
}

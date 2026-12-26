import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { hijri, isDate, today } from '../../lib/dates'
import { FOUNDATIONS } from '../../lib/foundations'
import { formatDate, formatTaka } from '../../lib/number'
import { paidIn, yearSummary } from '../../lib/records'
import { useAccount } from '../../store/account'
import { useCalculation, useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { useGiving, useYearPayments } from '../../store/giving'
import { MomentView } from './MomentView'
import { NumberInput } from './NumberInput'
import { ReportCard } from './ReportCard'
import { Problem, saveCurrent } from './SaveCard'

/** Due, given and remaining for this Hijri year. An open calculation comes first, then the saved one. */
function useYear() {
  const result = useResult()
  const payments = useYearPayments()
  const calculations = useAccount((s) => s.calculations)
  const saved = yearSummary(hijri(today()).year, calculations, [])
  const open = result.total > 0
  const due = open ? result.zakat : saved.due
  const paid = paidIn(payments)
  return { open, due, paid, left: Math.max(0, due - paid), net: open ? result.net : (saved.latest?.totals.net ?? 0), payments }
}

export function Tiles({ due, paid, left }: { due: number; paid: number; left: number }) {
  const { t, i18n } = useTranslation()
  return (
    <dl className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
      {([['due', due], ['paid', paid], ['remaining', left]] as const).map(([key, amount]) => (
        <div key={key} className="flex items-baseline justify-between gap-2 rounded-2xl bg-well px-4 py-3 min-[420px]:block">
          <dt className="text-sm text-muted">{t(`gave.${key}`)}</dt>
          <dd className="text-xl font-extrabold leading-tight wrap-anywhere">{formatTaka(amount, i18n.language)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Gave() {
  const { t, i18n } = useTranslation()
  const id = useId()
  const goTo = useFlow((s) => s.goTo)
  const { phase, editing, pay, play, edit } = useGiving()
  const { status, savePayment } = useAccount()
  const { savedId, changed } = useCalculation()
  const { open, due, paid, left, net, payments } = useYear()
  const signedIn = status === 'in'

  const [amount, setAmount] = useState(editing?.amount ?? left)
  const [recipient, setRecipient] = useState(editing?.recipient ?? '')
  const [date, setDate] = useState(editing?.date ?? today())
  const [alsoSave, setAlsoSave] = useState(true)
  const [wrong, setWrong] = useState<'badAmount' | 'badDate' | null>(null)
  const canSaveToo = signedIn && !editing && open && (savedId === null || changed)

  if (phase !== 'idle') return <MomentView />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!(amount > 0)) return setWrong('badAmount')
    if (!isDate(date) || date > today()) return setWrong('badDate')
    setWrong(null)
    const payment = { amount: Math.round(amount * 100) / 100, recipient: recipient.trim().slice(0, 80), date, hijriYear: hijri(date).year }
    if (editing) {
      void savePayment(payment, editing.id)
      edit(null)
      return goTo('dashboard')
    }
    if (canSaveToo && alsoSave) void saveCurrent()
    if (signedIn) void savePayment(payment, null)
    else pay(payment)
    setAmount(Math.max(0, left - payment.amount))
    setRecipient('')
    play({ amount: payment.amount, before: net })
  }
  const back = () => {
    if (editing) edit(null)
    goTo(editing || !open ? 'dashboard' : 'give')
  }

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t(editing ? 'gave.editTitle' : 'gave.title')}</h2>
      {!editing && <p className="mt-2 text-muted">{t('gave.body')}</p>}
      {!editing && due > 0 && <Tiles due={due} paid={paid} left={left} />}
      {!editing && due > 0 && left === 0 && <p className="mt-3 rounded-2xl bg-accent-soft p-4 font-semibold">{t('gave.all')}</p>}

      <form noValidate onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor={`${id}a`} className="mb-1.5 block font-semibold">{t('gave.amount')}</label>
          <NumberInput id={`${id}a`} prefix="৳" value={amount} onValue={setAmount} aria-invalid={wrong === 'badAmount'} aria-describedby={wrong ? `${id}w` : undefined} />
        </div>
        <div>
          <label htmlFor={`${id}r`} className="mb-1.5 block font-semibold">{t('gave.recipient')} <span className="font-normal text-muted">({t('gave.recipientHint')})</span></label>
          <input id={`${id}r`} list={`${id}l`} className="field px-3 font-semibold" maxLength={80} autoComplete="off" value={recipient} onChange={(e) => setRecipient(e.target.value)} />
          <datalist id={`${id}l`}>{FOUNDATIONS.map((f) => <option key={f.id} value={t(`give.names.${f.id}`)} />)}</datalist>
        </div>
        <div>
          <label htmlFor={`${id}d`} className="mb-1.5 block font-semibold">{t('gave.date')}</label>
          <input id={`${id}d`} type="date" className="field px-3 font-semibold" max={today()} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={wrong === 'badDate'} aria-describedby={wrong ? `${id}w` : undefined} />
        </div>
        {canSaveToo && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
            <input type="checkbox" className="size-5 accent-accent" checked={alsoSave} onChange={(e) => setAlsoSave(e.target.checked)} />
            {t('gave.alsoSave')}
          </label>
        )}
        <p id={`${id}w`} role="alert" className="font-semibold text-warn empty:hidden">{wrong ? t(`gave.${wrong}`) : ''}</p>
        <div className="flex flex-wrap justify-between gap-3">
          <button type="button" className="btn btn-quiet" onClick={back}>{t('common.back')}</button>
          <button type="submit" className="btn btn-main">{t(editing ? 'gave.update' : 'gave.submit')}</button>
        </div>
      </form>
      <Problem />

      {!editing && payments.length > 0 && (
        <section className="mt-7">
          <h3 className="text-xl font-bold">{t('gave.list')}</h3>
          <ul className="mt-1 divide-y divide-line">
            {payments.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-4 py-2.5">
                <span className="min-w-0"><span className="block font-semibold wrap-anywhere">{p.recipient || t('gave.unnamed')}</span><span className="text-sm text-muted">{formatDate(p.date, i18n.language)}</span></span>
                <span className="shrink-0 font-bold tabular-nums">{formatTaka(p.amount, i18n.language)}</span>
              </li>
            ))}
          </ul>
          {!signedIn && <p className="text-sm text-muted">{t('gave.guest')}</p>}
        </section>
      )}
      {!editing && open && payments.length > 0 && <ReportCard />}
    </>
  )
}

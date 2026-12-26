import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatHijri, formatYear, hijri, nextHijriYear, today } from '../../lib/dates'
import { formatDate, formatNumber, formatTaka } from '../../lib/number'
import { byDate, toCsv, yearsOf, yearSummary, type CalculationRecord } from '../../lib/records'
import { useAccount } from '../../store/account'
import { toRecord, useCalculation, useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { useGiving } from '../../store/giving'
import { ConfirmButton } from './ConfirmButton'
import { Tiles } from './Gave'
import { Problem, saveCurrent, SignInButton, useUnsaved } from './SaveCard'
import { WealthChart } from './WealthChart'

/** Nothing is saved by itself: a calculation made before signing in waits here for a yes. */
function AskToSave() {
  const { t, i18n } = useTranslation()
  const result = useResult()
  const savedId = useCalculation((s) => s.savedId)
  const guest = useGiving((s) => s.payments.length)
  const unsaved = useUnsaved()
  const [no, setNo] = useState(false)
  if (no || !unsaved) return null
  const { totals } = toRecord()
  return (
    <section className="mt-5 rounded-2xl bg-accent-soft p-4">
      <h3 className="font-bold">{t('account.askTitle')}</h3>
      {result.total > 0 && <p className="mt-1 text-[15px]">{t('account.askBody', { net: formatTaka(totals.net, i18n.language), zakat: formatTaka(totals.zakat, i18n.language) })}</p>}
      {guest > 0 && <p className="mt-1 text-[15px]">{t('account.askPayments', { number: formatNumber(guest, i18n.language) })}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" onClick={saveCurrent}>{t(savedId ? 'account.update' : 'account.save')}</button>
        <button type="button" className="btn btn-quiet" onClick={() => setNo(true)}>{t('account.notNow')}</button>
      </div>
    </section>
  )
}

function DeleteAll() {
  const { t } = useTranslation()
  const removeAll = useAccount((s) => s.removeAll)
  const [state, setState] = useState<'closed' | 'asking' | 'busy' | 'done'>('closed')
  if (state === 'done') return <p role="status" className="font-semibold">{t('dashboard.removed')}</p>
  if (state === 'closed') return <button type="button" className="btn btn-quiet" onClick={() => setState('asking')}>{t('dashboard.removeAll')}</button>
  const yes = async () => {
    setState('busy')
    if (!(await removeAll())) return setState('asking')
    useCalculation.getState().forgetSaved()
    setState('done')
  }
  return (
    <div role="alertdialog" aria-label={t('dashboard.removeAll')} className="w-full rounded-2xl border-2 border-warn p-4">
      <p className="font-semibold">{t('dashboard.removeAsk')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" autoFocus className="btn btn-quiet" onClick={() => setState('closed')}>{t('dashboard.cancel')}</button>
        <button type="button" className="btn btn-ask" disabled={state === 'busy'} onClick={yes}>{t('dashboard.removeYes')}</button>
      </div>
    </div>
  )
}

export function Dashboard() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const goTo = useFlow((s) => s.goTo)
  const { status, name, ready, calculations, payments, signOut, removeCalculation, removePayment } = useAccount()
  const years = yearsOf(calculations, payments)
  const current = hijri(today()).year
  const [picked, setPicked] = useState<number | null>(null)
  const year = picked !== null && years.includes(picked) ? picked : (years.includes(current) ? current : (years[0] ?? current))
  const { due, paid, remaining } = yearSummary(year, calculations, payments)
  const oldestFirst = [...calculations].sort(byDate)
  const latest = oldestFirst.filter((c) => c.input.yearComplete).at(-1)
  const yearPayments = payments.filter((p) => p.hijriYear === year)

  if (status !== 'in') {
    return (
      <>
        <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('dashboard.title')}</h2>
        <p className="mt-2 text-muted">{t(status === 'checking' ? 'dashboard.loading' : 'account.why')}</p>
        <Problem />
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button type="button" className="btn btn-quiet" onClick={() => goTo('welcome')}>{t('common.back')}</button>
          {status === 'out' && <SignInButton />}
        </div>
      </>
    )
  }

  const open = (record: CalculationRecord) => {
    useCalculation.getState().open(record)
    useFlow.getState().load(record.input.picked, record.input.yearComplete)
  }
  const startNew = () => {
    useCalculation.getState().reset()
    useFlow.getState().reset()
    goTo('eligibility')
  }
  const exportCsv = async () => {
    const { saveFile } = await import('../../report')
    const head = ['csvType', 'csvDate'].map((k) => t(`dashboard.${k}`)).concat(t('dashboard.year'), ...['csvWealth', 'csvDebts'].map((k) => t(`dashboard.${k}`)), t('dashboard.chart'), ...['csvZakat', 'csvPaid', 'csvTo'].map((k) => t(`dashboard.${k}`)))
    const rows = [
      ...oldestFirst.map((c) => [t('dashboard.csvCalc'), c.date, c.hijriYear, c.totals.wealth, c.totals.debts, c.totals.net, c.totals.zakat, '', '']),
      ...[...payments].sort(byDate).map((p) => [t('dashboard.csvPay'), p.date, p.hijriYear, '', '', '', '', p.amount, p.recipient]),
    ]
    saveFile(new Blob([toCsv(head, rows)], { type: 'text/csv;charset=utf-8' }), `zakat-records-${today()}.csv`)
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('dashboard.title')}</h2>
          <p className="mt-1 text-muted wrap-anywhere">{name}</p>
        </div>
        <button type="button" className="link min-h-11 font-semibold" onClick={async () => { await signOut(); goTo('welcome') }}>{t('account.signOut')}</button>
      </div>
      <Problem />
      <AskToSave />

      {!ready ? <p className="mt-6 text-muted" role="status">{t('dashboard.loading')}</p> : years.length === 0 ? (
        <div className="mt-6">
          <p className="text-muted">{t('dashboard.empty')}</p>
          <button type="button" className="btn btn-main mt-4" onClick={startNew}>{t('dashboard.new')}</button>
        </div>
      ) : (
        <>
          <label className="mt-5 flex items-center justify-between gap-3">
            <span className="font-semibold">{t('dashboard.year')}</span>
            <select className="field w-auto cursor-pointer px-3 font-semibold" value={year} onChange={(e) => setPicked(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{formatYear(y, lang)}</option>)}
            </select>
          </label>
          <Tiles due={due} paid={paid} left={remaining} />

          {latest && (
            <div className="mt-2.5 rounded-2xl border border-line px-4 py-3">
              <p className="text-sm text-muted">{t('dashboard.next')}</p>
              <p className="text-lg font-bold">{formatDate(nextHijriYear(latest.date), lang)}</p>
              <p className="text-sm text-muted">{formatHijri(nextHijriYear(latest.date), lang)}. {t('dashboard.nextNote')}</p>
            </div>
          )}
          {oldestFirst.length > 1 && <WealthChart records={oldestFirst.slice(-12)} />}

          <section className="mt-6">
            <h3 className="text-xl font-bold">{t('dashboard.history')}</h3>
            <ul className="mt-1 divide-y divide-line">
              {[...oldestFirst].reverse().map((c) => {
                const day = formatDate(c.date, lang)
                return (
                  <li key={c.id} className="py-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span><span className="block font-semibold">{day}</span><span className="text-sm text-muted">{formatHijri(c.date, lang)}</span></span>
                      <span className="text-right tabular-nums"><span className="block font-bold">{formatTaka(c.totals.net, lang)}</span><span className="text-sm text-muted">{t('dashboard.zakat', { amount: formatTaka(c.totals.zakat, lang) })}</span></span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-quiet btn-small" aria-label={`${t('dashboard.openIt')}: ${day}`} onClick={() => open(c)}>{t('dashboard.openIt')}</button>
                      <ConfirmButton className="btn btn-quiet btn-small" label={t('dashboard.delete')} name={day} sure={t('dashboard.deleteSure')} onConfirm={() => {
                        void removeCalculation(c.id)
                        if (useCalculation.getState().savedId === c.id) useCalculation.getState().forgetSaved()
                      }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="mt-6">
            <h3 className="text-xl font-bold">{t('dashboard.payments')}, {formatYear(year, lang)}</h3>
            {yearPayments.length === 0 && <p className="mt-2 text-muted">{t('dashboard.noPayments')}</p>}
            <ul className="mt-1 divide-y divide-line">
              {yearPayments.map((p) => {
                const who = p.recipient || t('gave.unnamed')
                return (
                  <li key={p.id} className="py-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="min-w-0"><span className="block font-semibold wrap-anywhere">{who}</span><span className="text-sm text-muted">{formatDate(p.date, lang)}</span></span>
                      <span className="shrink-0 font-bold tabular-nums">{formatTaka(p.amount, lang)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-quiet btn-small" aria-label={`${t('dashboard.editIt')}: ${who}`} onClick={() => { useGiving.getState().edit(p); goTo('gave') }}>{t('dashboard.editIt')}</button>
                      <ConfirmButton className="btn btn-quiet btn-small" label={t('dashboard.delete')} name={who} sure={t('dashboard.deleteSure')} onConfirm={() => removePayment(p.id)} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-main" onClick={() => goTo('gave')}><Plus aria-hidden className="size-5" />{t('dashboard.add')}</button>
            <button type="button" className="btn btn-quiet" onClick={startNew}>{t('dashboard.new')}</button>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
            <button type="button" className="btn btn-quiet" onClick={exportCsv}>{t('dashboard.csv')}</button>
            <DeleteAll />
          </div>
        </>
      )}
    </>
  )
}

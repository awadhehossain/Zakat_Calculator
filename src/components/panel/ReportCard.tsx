import { Download, Printer } from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { today } from '../../lib/dates'
import { useCalculation, useResult, useResultState } from '../../store/calculation'
import { useYearPayments } from '../../store/giving'

/** The report code and its drawing are fetched only when someone asks for a report. */
export function ReportCard() {
  const { t, i18n } = useTranslation()
  const id = useId()
  const result = useResult()
  const state = useResultState(result)
  const { prices, ownPrices, yearType, instalments, savedDate } = useCalculation()
  const payments = useYearPayments()
  const [name, setName] = useState('')
  const [job, setJob] = useState<'idle' | 'working' | 'failed'>('idle')

  const make = async (print: boolean) => {
    setJob('working')
    try {
      const [{ buildReport }, { downloadReport, printReport }] = await Promise.all([import('../../report/model'), import('../../report')])
      const date = savedDate ?? today()
      const report = buildReport(t, i18n.language, { result, prices, ownPrices, yearType, instalments, state, date, name, payments })
      if (print) await printReport(report)
      else await downloadReport(report, `zakat-report-${date}.pdf`)
      setJob('idle')
    } catch {
      setJob('failed')
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-line p-4">
      <h3 className="text-xl font-bold">{t('report.heading')}</h3>
      <p className="mt-1 text-[15px] text-muted">{t('report.body')}</p>
      <label htmlFor={id} className="mt-3 block text-[15px] font-semibold">{t('report.name')} <span className="font-normal text-muted">({t('report.nameHint')})</span></label>
      <input id={id} className="field mt-1 px-3 font-semibold" maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" disabled={job === 'working'} onClick={() => make(false)}><Download aria-hidden className="size-5" />{t('report.download')}</button>
        <button type="button" className="btn btn-quiet" disabled={job === 'working'} onClick={() => make(true)}><Printer aria-hidden className="size-5" />{t('report.print')}</button>
      </div>
      <p role="status" className="mt-2 text-[15px] font-medium text-brass empty:hidden">{job === 'idle' ? '' : t(`report.${job}`)}</p>
    </section>
  )
}

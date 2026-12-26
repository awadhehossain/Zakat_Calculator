import { useTranslation } from 'react-i18next'
import { debtFields } from '../../lib/fields'
import { useCalculation } from '../../store/calculation'
import { Choice } from './Choice'
import { MoneyField } from './MoneyField'
import { TotalBar } from './TotalBar'

export function Debts() {
  const { t } = useTranslation()
  const { instalments, setInstalments } = useCalculation()

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('debts.title')}</h2>
      <p className="mt-2 text-muted">{t('debts.body')}</p>

      <div className="mt-3 divide-y divide-line">
        {debtFields(instalments).map((field) => (
          <div key={field.id}>
            <MoneyField field={field} />
            {field.id.startsWith('instalments') && (
              <div className="pb-4">
                <Choice label={t('debts.rule')} value={instalments} onChange={setInstalments}
                  options={[{ value: 'year', label: t('debts.year') }, { value: 'now', label: t('debts.now') }]} />
              </div>
            )}
          </div>
        ))}
      </div>

      <details className="mt-3 rounded-2xl border border-line px-4">
        <summary className="flex min-h-12 items-center font-semibold">{t('debts.longTitle')}</summary>
        <p className="pb-4 text-[15px] text-muted">{t('debts.long')}</p>
      </details>
      <TotalBar afterDebts back="amounts" next="result" nextLabel={t('debts.finish')} />
    </>
  )
}

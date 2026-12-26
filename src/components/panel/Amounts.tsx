import { useTranslation } from 'react-i18next'
import { CATEGORY_IDS } from '../../lib/categories'
import { ASSET_FIELDS } from '../../lib/fields'
import { formatTaka } from '../../lib/number'
import { categoryTotal, useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { ItemArt } from '../stage/ItemArt'
import { MetalFields } from './MetalFields'
import { MoneyField } from './MoneyField'
import { Rules } from './Rules'
import { TotalBar } from './TotalBar'

export function Amounts() {
  const { t, i18n } = useTranslation()
  const picked = useFlow((s) => s.picked)
  const result = useResult()
  const chosen = CATEGORY_IDS.filter((id) => picked.includes(id))
  const blank = chosen.filter((id) => categoryTotal(id, result) === 0)

  return (
    <>
      <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('amounts.title')}</h2>
      <p className="mt-2 text-muted">{t('amounts.body')}</p>

      <div className="mt-4 space-y-3">
        {chosen.map((id, i) => {
          const total = categoryTotal(id, result)
          return (
            <details key={id} open={i === 0 || chosen.length <= 3} className="rounded-2xl bg-well px-4">
              <summary className="flex min-h-16 items-center py-2">
                <svg viewBox="-2 -4 124 90" aria-hidden className="w-13 shrink-0"><ItemArt id={id} /></svg>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug">{t(`wealth.items.${id}.name`)}</span>
                  <span className={`block text-sm tabular-nums ${total > 0 ? 'font-semibold text-brass' : 'text-muted'}`}>
                    {total > 0 ? formatTaka(total, i18n.language) : t('amounts.empty')}
                  </span>
                </span>
              </summary>
              {id === 'gold' || id === 'silver' ? (
                <MetalFields metal={id} />
              ) : (
                <div className="divide-y divide-line pb-2">{ASSET_FIELDS[id].map((field) => <MoneyField key={field.id} field={field} />)}</div>
              )}
              {id === 'shares' && <p className="pb-4 text-sm text-muted">{t('amounts.crypto')}</p>}
            </details>
          )
        })}
      </div>

      <Rules />
      {blank.length > 0 && blank.length < chosen.length && (
        <p className="mt-4 text-sm font-medium text-muted">{t('amounts.blank', { list: blank.map((id) => t(`wealth.items.${id}.name`)).join(', ') })}</p>
      )}
      <TotalBar back="wealth" next="debts" nextLabel={t('common.next')} />
    </>
  )
}

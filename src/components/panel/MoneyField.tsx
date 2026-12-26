import { ExternalLink } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCES, type Field } from '../../lib/fields'
import { spellAmount } from '../../lib/number'
import { useCalculation } from '../../store/calculation'
import { NumberInput } from './NumberInput'

export function MoneyField({ field }: { field: Field }) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const value = useCalculation((s) => s.amounts[field.id] ?? 0)
  const setAmount = useCalculation((s) => s.setAmount)
  const name = t(`fields.${field.id}.name`)

  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-semibold leading-snug">{name}</label>
        <a href={SOURCES[field.source]} target="_blank" rel="noreferrer" aria-label={t('amounts.sourceFor', { name })} className="-my-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end gap-1 text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink">
          {t('amounts.source')}
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
      <p id={`${id}-hint`} className="mb-2 text-sm leading-snug text-muted">
        {t(`fields.${field.id}.hint`)}
        {field.differ && <span className="mt-1 block font-semibold text-brass">{t('amounts.differ')}</span>}
      </p>
      <NumberInput id={id} aria-describedby={`${id}-hint`} value={value} onValue={(v) => setAmount(field.id, v)} prefix="৳" />
      {value >= 1000 && <p className="mt-1 text-sm font-medium text-brass">{spellAmount(value, i18n.language)}</p>}
    </div>
  )
}

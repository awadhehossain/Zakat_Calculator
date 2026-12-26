import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber, parseNumber, tidyNumber } from '../../lib/number'

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'prefix'> {
  value: number
  onValue: (value: number) => void
  decimals?: number
  prefix?: string
  suffix?: string
  /** Report the value when the user leaves the field, not on every key */
  late?: boolean
}

/** Takes Bangla or English digits with commas, and tidies them when the user leaves the field. */
export function NumberInput({ value, onValue, decimals = 2, prefix, suffix, late, className = '', ...rest }: Props) {
  const { i18n } = useTranslation()
  const [draft, setDraft] = useState<string | null>(null)
  const written = value > 0 ? formatNumber(value, i18n.language, decimals) : ''

  return (
    <span className={`field ${className}`}>
      {prefix && <span aria-hidden className="pl-3.5 font-semibold text-muted">{prefix}</span>}
      <input
        {...rest}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={formatNumber(0, i18n.language)}
        value={draft ?? written}
        onFocus={() => setDraft(written)}
        onChange={(e) => {
          const text = tidyNumber(e.target.value)
          setDraft(text)
          if (!late) onValue(parseNumber(text))
        }}
        onBlur={() => {
          if (late && draft !== null && draft !== written) onValue(parseNumber(draft))
          setDraft(null)
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
        className="min-w-0 flex-1 bg-transparent px-3 font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-muted"
      />
      {suffix && <span aria-hidden className="pr-3.5 text-[15px] text-muted">{suffix}</span>}
    </span>
  )
}

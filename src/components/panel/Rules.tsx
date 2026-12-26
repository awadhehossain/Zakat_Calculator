import { useTranslation } from 'react-i18next'
import { formatDate, formatNumber } from '../../lib/number'
import { CARATS, RATES, type Metal } from '../../lib/zakat'
import { DEFAULT_PRICES } from '../../config/prices'
import { useCalculation } from '../../store/calculation'
import { Choice } from './Choice'
import { NumberInput } from './NumberInput'

const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000

function Price({ label, value, onValue, suffix }: { label: string; value: number; onValue: (v: number) => void; suffix?: string }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1">
      <span className="text-[15px]">{label}</span>
      <NumberInput late className="w-36 shrink-0" prefix={suffix ? undefined : '৳'} suffix={suffix} value={value} onValue={onValue} />
    </label>
  )
}

/** Prices, their dates and the year type. Every value can be changed; an emptied price returns to its default. */
export function Rules() {
  const { t, i18n } = useTranslation()
  const { prices, ownPrices, yearType, setPrices, resetPrices, setYearType } = useCalculation()
  const lang = i18n.language
  const old = !ownPrices && Date.now() - Date.parse(prices.date) > TWO_WEEKS
  const rate = (type: keyof typeof RATES) => formatNumber(RATES[type] * 100, lang, 3)

  return (
    <details className="mt-4 rounded-2xl border border-line px-4">
      <summary className="flex min-h-12 items-center py-2 font-semibold">{t('rules.title')}</summary>
      <div className="space-y-4 pb-4">
        <div className="text-sm text-muted">
          <p>{t('rules.marketDate', { date: formatDate(prices.date, lang) })}</p>
          <p>{t('rules.nisabDate', { date: formatDate(prices.nisabDate, lang) })}</p>
          {(ownPrices || old) && <p className="mt-1 font-semibold text-brass">{t(ownPrices ? 'rules.own' : 'rules.old')}</p>}
          {ownPrices && (
            <button type="button" onClick={resetPrices} className="min-h-11 font-semibold text-ink underline underline-offset-4">{t('rules.reset')}</button>
          )}
        </div>
        {(['gold', 'silver'] as Metal[]).map((metal) => (
          <div key={metal}>
            <h3 className="font-semibold">{t(`rules.${metal}Price`)}</h3>
            {CARATS.map((carat) => (
              <Price key={carat} label={t(`metal.${carat}`)} value={prices[metal][carat]}
                onValue={(v) => setPrices({ [metal]: { ...prices[metal], [carat]: v || DEFAULT_PRICES[metal][carat] } })} />
            ))}
          </div>
        ))}
        <div>
          <Price label={t('rules.silverNisab')} value={prices.silverNisab} onValue={(v) => setPrices({ silverNisab: v || DEFAULT_PRICES.silverNisab })} />
          <Price label={t('rules.resale')} suffix="%" value={prices.resale * 100} onValue={(v) => setPrices({ resale: v ? Math.min(v, 100) / 100 : DEFAULT_PRICES.resale })} />
          <p className="text-sm text-muted">{t('rules.resaleHint')}</p>
        </div>
        <div>
          <Choice label={t('rules.yearType')} value={yearType} onChange={setYearType}
            options={[{ value: 'lunar', label: t('rules.lunar', { rate: rate('lunar') }) }, { value: 'solar', label: t('rules.solar', { rate: rate('solar') }) }]} />
          <p className="mt-2 text-sm text-muted">{t('rules.yearHint')}</p>
        </div>
      </div>
    </details>
  )
}

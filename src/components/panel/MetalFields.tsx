import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatNumber, formatTaka } from '../../lib/number'
import { CARATS, type Carat, type Metal } from '../../lib/zakat'
import { lotWeight, useCalculation, type LotInput } from '../../store/calculation'
import { Choice } from './Choice'
import { NumberInput } from './NumberInput'

function LotRow({ metal, lot, only }: { metal: Metal; lot: LotInput; only: boolean }) {
  const { t, i18n } = useTranslation()
  const { prices, editLot, removeLot } = useCalculation()
  const lang = i18n.language
  const named = (part: string) => `${t(`wealth.items.${metal}.name`)}, ${t(`metal.${part}`)}`
  const weight = lotWeight(lot)
  const price = prices[metal][lot.carat]
  const edit = (change: Partial<LotInput>) => editLot(metal, lot.key, change)

  return (
    <div className="rounded-2xl border border-line p-3">
      <div className="flex gap-2">
        <select aria-label={named('carat')} value={lot.carat} onChange={(e) => edit({ carat: e.target.value as Carat })} className="field flex-1 cursor-pointer px-3 font-semibold">
          {CARATS.map((c) => <option key={c} value={c}>{t(`metal.${c}`)}</option>)}
        </select>
        {!only && (
          <button type="button" aria-label={named('remove')} onClick={() => removeLot(metal, lot.key)} className="grid size-12 shrink-0 place-items-center rounded-xl border border-line text-muted transition hover:bg-well hover:text-ink">
            <Trash2 aria-hidden className="size-5" />
          </button>
        )}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {lot.unit === 'bhori' ? (
          <>
            <NumberInput aria-label={named('bhori')} suffix={t('metal.bhori')} decimals={4} value={lot.bhori} onValue={(bhori) => edit({ bhori })} />
            <NumberInput aria-label={named('ana')} suffix={t('metal.ana')} decimals={4} value={lot.ana} onValue={(ana) => edit({ ana })} />
          </>
        ) : (
          <NumberInput className="col-span-2" aria-label={named('gram')} suffix={t('metal.gram')} decimals={4} value={lot.gram} onValue={(gram) => edit({ gram })} />
        )}
      </div>
      {weight > 0 && (
        <p className="mt-2 text-sm font-medium tabular-nums text-brass">
          {t('metal.sum', {
            weight: formatNumber(weight, lang, 3), price: formatTaka(price, lang),
            resale: formatNumber(prices.resale * 100, lang, 1), total: formatTaka(weight * price * prices.resale, lang),
          })}
        </p>
      )}
    </div>
  )
}

export function MetalFields({ metal }: { metal: Metal }) {
  const { t } = useTranslation()
  const lots = useCalculation((s) => s.lots[metal])
  const { addLot, editLot } = useCalculation.getState()

  return (
    <div className="space-y-3 pb-3 pt-1">
      <p className="text-sm leading-snug text-muted">{t('metal.worn')} {t('metal.stones')}</p>
      <Choice
        label={t('metal.unit')}
        hideLabel
        value={lots[0]?.unit}
        onChange={(unit) => lots.forEach((lot) => editLot(metal, lot.key, { unit }))}
        options={[{ value: 'bhori', label: t('metal.bhoriAna') }, { value: 'gram', label: t('metal.gram') }]}
      />
      {lots.map((lot) => <LotRow key={lot.key} metal={metal} lot={lot} only={lots.length === 1} />)}
      {lots.length < CARATS.length && (
        <button type="button" onClick={() => addLot(metal)} className="inline-flex min-h-11 items-center gap-2 rounded-lg font-semibold underline-offset-4 hover:underline">
          <Plus aria-hidden className="size-5 text-brass" />
          {t('metal.add')}
        </button>
      )}
    </div>
  )
}

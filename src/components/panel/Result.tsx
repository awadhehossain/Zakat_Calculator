import { motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber, formatTaka } from '../../lib/number'
import type { ZakatResult } from '../../lib/zakat'
import { useCalculation, useResult } from '../../store/calculation'
import { useFlow } from '../../store/flow'
import { Rules } from './Rules'

function Row({ name, value, strong }: { name: ReactNode; value: string; strong?: boolean }) {
  return (
    <tr className={strong ? 'border-t border-line font-bold' : ''}>
      <th scope="row" className={`py-1.5 pr-3 text-left ${strong ? '' : 'font-normal'}`}>{name}</th>
      <td className="whitespace-nowrap py-1.5 text-right tabular-nums">{value}</td>
    </tr>
  )
}

function NisabMeter({ result }: { result: ZakatResult }) {
  const { t, i18n } = useTranslation()
  const silverNisab = useCalculation((s) => s.prices.silverNisab)
  const lang = i18n.language
  const { basis, have, need, met } = result.nisab
  const weight = (n: number) => formatNumber(n, lang, 2)
  const metal = basis === 'value' ? '' : t(`wealth.items.${basis}.name`)
  const share = need > 0 ? Math.min(1, have / need) : 0

  return (
    <div className="mt-5 rounded-2xl bg-well p-4">
      <p className="font-semibold">
        {t('result.nisab')}: {basis === 'value'
          ? t('result.nisabValue', { need: formatTaka(need, lang), price: formatTaka(silverNisab, lang) })
          : t('result.nisabWeight', { need: weight(need), metal })}
      </p>
      <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full bg-line">
        <motion.div className="h-full origin-left rounded-full bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: share }} transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }} />
      </div>
      <p className="mt-2 text-[15px] text-muted">
        {t('result.have', { have: basis === 'value' ? formatTaka(have, lang) : t('metal.weight', { weight: weight(have) }) })}
        {met && <span className="font-semibold text-brass"> · {t('result.reached')}</span>}
      </p>
    </div>
  )
}

function Breakdown({ result }: { result: ZakatResult }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const taka = (n: number) => formatTaka(n, lang)
  return (
    <section className="mt-6">
      <h3 className="text-xl font-bold">{t('result.breakdown')}</h3>
      <table className="mt-2 w-full text-[15px]">
        <caption className="sr-only">{t('result.breakdown')}</caption>
        <tbody>
          {result.metals.map((line) => (
            <Row key={line.id} value={taka(line.amount)} name={<>
              {t(`wealth.items.${line.metal}.name`)}
              <span className="block text-sm text-muted">{t(`metal.${line.carat}`)}, {t('metal.weight', { weight: formatNumber(line.bhori, lang, 3) })}</span>
            </>} />
          ))}
          {result.assets.map((line) => <Row key={line.id} name={t(`fields.${line.id}.name`)} value={taka(line.amount)} />)}
          <Row strong name={t('result.totalAssets')} value={taka(result.total)} />
          {result.debts.map((line) => <Row key={line.id} name={t(`fields.${line.id}.name`)} value={`− ${taka(line.amount)}`} />)}
          {result.debts.length > 0 && <Row strong name={t('result.net')} value={taka(result.net)} />}
          <Row strong name={t('result.zakatRow', { rate: formatNumber(result.rate * 100, lang, 3) })} value={taka(result.zakat)} />
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted">{t('result.school')}</p>
    </section>
  )
}

function StartAgain() {
  const { t } = useTranslation()
  const [sure, setSure] = useState(false)
  useEffect(() => {
    if (!sure) return
    const timer = setTimeout(() => setSure(false), 4000)
    return () => clearTimeout(timer)
  }, [sure])
  const press = () => {
    if (!sure) return setSure(true)
    useCalculation.getState().reset()
    useFlow.getState().reset()
  }
  return <button type="button" aria-live="polite" className={`btn ${sure ? 'btn-main' : 'btn-quiet'}`} onClick={press}>{t(sure ? 'result.sure' : 'result.again')}</button>
}

export function Result() {
  const { t, i18n } = useTranslation()
  const { answers, goTo } = useFlow()
  const result = useResult()
  const lang = i18n.language
  const taka = (n: number) => formatTaka(n, lang)

  if (result.total === 0) {
    return (
      <>
        <h2 tabIndex={-1} className="text-3xl font-extrabold leading-tight">{t('result.nothing')}</h2>
        <p className="mt-2 text-muted">{t('result.nothingBody')}</p>
        <button type="button" className="btn btn-main mt-6" onClick={() => goTo('amounts')}>{t('result.fill')}</button>
      </>
    )
  }

  const { met, basis, have, need } = result.nisab
  const kind = !met ? 'below' : answers.adult === false ? 'exempt' : answers.year === false ? 'notYet' : 'due'
  const body = {
    due: t('result.dueBody', { net: taka(result.net), rate: formatNumber(result.rate * 100, lang, 3) }),
    notYet: t('result.notYetBody'),
    exempt: t('result.exemptBody', { amount: taka(result.zakat) }),
    // Round up, so a tiny gap never reads as zero.
    below: basis === 'value'
      ? t('result.belowValue', { amount: taka(Math.ceil(need - have)) })
      : t('result.belowWeight', { weight: formatNumber(Math.ceil((need - have) * 100) / 100, lang, 2) }),
  }[kind]

  return (
    <>
      <h2 tabIndex={-1} className={kind === 'due' ? 'text-xl font-bold text-muted' : 'text-3xl font-extrabold leading-tight'}>{t(`result.${kind}`)}</h2>
      {(kind === 'due' || kind === 'notYet') && (
        <p className="mt-1 text-5xl font-extrabold leading-tight wrap-anywhere tabular-nums text-brass sm:text-6xl">{taka(result.zakat)}</p>
      )}
      <p className="mt-2 text-muted">{body}</p>
      {result.metalOnly && !met && <p className="mt-3 rounded-2xl bg-accent-soft p-4 text-[15px]">{t('result.metalOnly')}</p>}

      <NisabMeter result={result} />
      <Breakdown result={result} />
      <Rules />

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => goTo('debts')}>{t('common.back')}</button>
        <StartAgain />
      </div>
    </>
  )
}

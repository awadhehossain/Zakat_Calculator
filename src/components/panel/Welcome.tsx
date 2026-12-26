import { ArrowRight, Languages, ShieldCheck, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFlow } from '../../store/flow'
import { VerseCard } from './VerseCard'

const FACTS = [
  ['noLogin', UserRound],
  ['private', ShieldCheck],
  ['bilingual', Languages],
] as const

export function Welcome() {
  const { t } = useTranslation()
  const goTo = useFlow((s) => s.goTo)
  return (
    <>
      <h1 tabIndex={-1} className="text-balance text-4xl font-extrabold leading-[1.15] sm:text-5xl sm:leading-[1.12]">{t('welcome.title')}</h1>
      <p className="mt-3 text-balance text-xl font-bold leading-snug text-brass sm:text-2xl">{t('welcome.right')}</p>
      <p className="mt-2 max-w-[52ch] text-muted">{t('welcome.body')}</p>
      <button type="button" onClick={() => goTo('eligibility')} className="btn btn-main group mt-5 min-h-13 w-full text-lg sm:w-auto sm:px-10">
        {t('welcome.start')}
        <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
      </button>
      <VerseCard />
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium text-muted">
        {FACTS.map(([key, Icon]) => (
          <li key={key} className="flex items-start gap-2.5">
            <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brass" />
            {t(`welcome.${key}`)}
          </li>
        ))}
      </ul>
    </>
  )
}

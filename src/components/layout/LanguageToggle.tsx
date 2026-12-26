import { useTranslation } from 'react-i18next'
import { withTransition } from '../../lib/transition'
import { useSettings, type Lang } from '../../store/settings'

const OPTIONS: { id: Lang; label: string; full: string }[] = [
  { id: 'bn', label: 'বাং', full: 'বাংলা' },
  { id: 'en', label: 'EN', full: 'EN, English' },
]

export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const lang = useSettings((s) => s.lang)

  const choose = (next: Lang) => {
    if (next === lang) return
    withTransition('lang', () => {
      document.documentElement.lang = next
      useSettings.getState().setLang(next)
      void i18n.changeLanguage(next)
    })
  }

  return (
    <div role="group" aria-label={t('nav.language')} className="flex rounded-full border border-line bg-card p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-label={o.full}
          aria-pressed={lang === o.id}
          onClick={() => choose(o.id)}
          className="min-h-11 min-w-12 rounded-full px-3 text-sm font-bold transition aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

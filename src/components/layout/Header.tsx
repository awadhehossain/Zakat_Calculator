import { useTranslation } from 'react-i18next'
import { AccountButton } from './AccountButton'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'
import { useDocumentSettings } from './useMode'

export function Header() {
  const { t } = useTranslation()
  useDocumentSettings(t('nav.brand'))
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <img src="/favicon.svg" alt="" className="size-10 shrink-0" />
        <span className="text-[15px] font-extrabold leading-tight sm:text-xl">{t('nav.brand')}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <AccountButton />
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  )
}

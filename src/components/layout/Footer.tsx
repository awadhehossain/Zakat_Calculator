import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="relative z-10 bg-ground">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-x-8 gap-y-1 px-4 py-3 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>{t('footer.disclaimer')}</p>
        <p className="flex flex-wrap items-center gap-x-4">
          <span>{t('footer.by')}</span>
          <a className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4" href="https://github.com/awadhehossain/Zakat_Calculator" target="_blank" rel="noreferrer">
            {t('footer.code')}
          </a>
        </p>
      </div>
    </footer>
  )
}

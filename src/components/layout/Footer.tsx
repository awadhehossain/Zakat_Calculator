import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="relative z-10 bg-ground">
      <p className="mx-auto max-w-[1240px] px-4 py-4 text-center text-sm text-muted sm:px-6">{t('footer.disclaimer')}</p>
    </footer>
  )
}

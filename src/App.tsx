import { MotionConfig } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Backdrop } from './components/layout/Backdrop'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { Panel } from './components/panel/Panel'
import { Stage } from './components/stage/Stage'

export default function App() {
  const { t } = useTranslation()
  return (
    <MotionConfig reducedMotion="user">
      <a href="#panel" className="skip-link">{t('nav.skip')}</a>
      <Backdrop />
      <div className="relative flex min-h-dvh flex-col">
        <Header />
        <main className="mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-x-8 px-4 pb-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <Stage />
          <Panel />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}

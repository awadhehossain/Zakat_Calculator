import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useSettings } from '../store/settings'
import { bn } from './bn'
import { en } from './en'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, bn: { translation: bn } },
  lng: useSettings.getState().lang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initAsync: false,
})

/** Writes a number in the digits of the current language, with Indian grouping. */
export const formatNumber = (value: number, lang: string) =>
  new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-IN').format(value)

export default i18n

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Mode = 'light' | 'dark'
export type Lang = 'bn' | 'en'

interface Settings {
  /** null = follow the device until the user chooses */
  mode: Mode | null
  lang: Lang
  setMode: (mode: Mode) => void
  setLang: (lang: Lang) => void
}

/** Only theme and language are stored on the device. No financial figures. */
export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      mode: null,
      lang: 'bn',
      setMode: (mode) => set({ mode }),
      setLang: (lang) => set({ lang }),
    }),
    { name: 'zakat-settings', partialize: ({ mode, lang }) => ({ mode, lang }) },
  ),
)

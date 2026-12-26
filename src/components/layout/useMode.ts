import { useEffect, useSyncExternalStore } from 'react'
import { useSettings, type Mode } from '../../store/settings'

const query = () => matchMedia('(prefers-color-scheme: dark)')
const subscribe = (notify: () => void) => {
  const q = query()
  q.addEventListener('change', notify)
  return () => q.removeEventListener('change', notify)
}

/** The theme in use: the user's choice, or the device setting until they choose. */
export function useMode(): Mode {
  const chosen = useSettings((s) => s.mode)
  const deviceDark = useSyncExternalStore(subscribe, () => query().matches)
  return chosen ?? (deviceDark ? 'dark' : 'light')
}

/** Keeps the <html> element in step with theme and language. Call once. */
export function useDocumentSettings(title: string) {
  const mode = useMode()
  const lang = useSettings((s) => s.lang)
  useEffect(() => {
    document.title = title
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', mode === 'dark' ? '#070b26' : '#7dbfdc')
  }, [title, mode, lang])
}

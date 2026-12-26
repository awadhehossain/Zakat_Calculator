/** Dates are plain "2026-12-26" strings in the user's own time zone. */
export function today(now = new Date()) {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

const DAY = 86_400_000
const noon = (iso: string) => new Date(`${iso}T12:00:00Z`)
export const isDate = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(noon(iso).getTime()) && noon(iso).toISOString().startsWith(iso)

const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' })

/** Umm al-Qura calendar. In Bangladesh the moon is often sighted a day later, so the app calls this approximate. */
export function hijri(iso: string) {
  const found = Object.fromEntries(parts.formatToParts(noon(iso)).map((p) => [p.type, Number.parseInt(p.value, 10)]))
  return { year: found.year ?? 0, month: found.month ?? 0, day: found.day ?? 0 }
}

const MONTHS = {
  bn: ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'],
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'],
}
const plain = (n: number, lang: string) => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en', { useGrouping: false }).format(n)
export const formatYear = plain

export function formatHijri(iso: string, lang: string) {
  const { year, month, day } = hijri(iso)
  return `${plain(day, lang)} ${MONTHS[lang === 'bn' ? 'bn' : 'en'][month - 1]} ${plain(year, lang)}`
}

/** The same Hijri day one year later. When a month has no 30th, the last day of it. */
export function nextHijriYear(iso: string) {
  const start = hijri(iso)
  for (let days = 350; days <= 358; days++) {
    const next = new Date(noon(iso).getTime() + days * DAY).toISOString().slice(0, 10)
    const h = hijri(next)
    if (h.year === start.year + 1 && h.month === start.month && (h.day === start.day || (h.day === 29 && start.day === 30 && hijri(new Date(noon(next).getTime() + DAY).toISOString().slice(0, 10)).month !== h.month))) return next
  }
  return new Date(noon(iso).getTime() + 354 * DAY).toISOString().slice(0, 10)
}

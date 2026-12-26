import { Pause, Play, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { VERSES } from '../../content/verses'
import { formatNumber } from '../../lib/number'
import { useSettings } from '../../store/settings'

const KEY = 'zakat-last-verse'
const CHANGE_EVERY = 16_000

const lastShown = () => {
  try {
    return Number(sessionStorage.getItem(KEY) ?? -1)
  } catch {
    return -1
  }
}

/** A random verse, never the same one twice in a row. */
const pickAfter = (previous: number) => {
  const others = VERSES.map((_, i) => i).filter((i) => i !== previous)
  return others[Math.floor(Math.random() * others.length)]!
}

export function VerseCard() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const [index, setIndex] = useState(() => pickAfter(lastShown()))
  const [paused, setPaused] = useState(false)
  const [reading, setReading] = useState(false)
  const [byHand, setByHand] = useState(false)
  const verse = VERSES[index]!

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, String(index))
    } catch {
      // Storage can be blocked. The verse still shows.
    }
  }, [index])

  // Waits while the reader points at the card or has focus in it.
  useEffect(() => {
    if (paused || reading) return
    const timer = setTimeout(() => {
      setByHand(false)
      setIndex(pickAfter(index))
    }, CHANGE_EVERY)
    return () => clearTimeout(timer)
  }, [index, paused, reading])

  const another = () => {
    setByHand(true)
    setIndex(pickAfter(index))
  }
  const label = t(paused ? 'welcome.play' : 'welcome.pause')

  return (
    <figure
      className="mt-6 rounded-2xl bg-well px-4 pb-2 pt-3"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setReading(true)}
      onPointerLeave={() => setReading(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setReading(true)}
      onBlur={() => setReading(false)}
    >
      {/* On wide screens all verses share one grid cell, so the card keeps one height and the scene never jumps. */}
      <div className="grid" aria-live={byHand ? 'polite' : 'off'}>
        {VERSES.map((v, i) => (
          <blockquote
            key={`${v.surah}:${v.ayah}`}
            aria-hidden={i !== index}
            className={`col-start-1 row-start-1 flex flex-col justify-center transition-[opacity,visibility] duration-700 ${i === index ? 'opacity-100 delay-300 max-lg:animate-[appear_.8s_ease]' : 'invisible opacity-0 max-lg:hidden'}`}
          >
            <p lang="ar" dir="rtl" className="text-balance text-center font-quran text-[24px] leading-[2] lg:text-[23px]">{v.arabic}</p>
            <p className="mt-1.5 text-balance text-center font-medium leading-normal">{v.meaning[lang]}</p>
          </blockquote>
        ))}
      </div>
      <figcaption className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-[15px]">
        <a href={`https://quran.com/${verse.surah}/${verse.ayah}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-brass underline underline-offset-4">
          {verse.name[lang]} {formatNumber(verse.surah, lang)}:{formatNumber(verse.ayah, lang)}
        </a>
        <span className="flex items-center">
          <button type="button" onClick={another} className="group inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold">
            <RefreshCw aria-hidden className="size-4 transition-transform duration-500 group-hover:rotate-90" />
            {t('welcome.another')}
          </button>
          <button type="button" onClick={() => setPaused(!paused)} aria-label={label} title={label} className="grid size-11 place-items-center rounded-lg">
            {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          </button>
        </span>
      </figcaption>
    </figure>
  )
}

import { useEffect, useState } from 'react'

/** Asks once more before it does something that cannot be undone. */
export function ConfirmButton({ label, sure, name, className = 'btn btn-quiet', onConfirm }: { label: string; sure: string; name?: string; className?: string; onConfirm: () => void }) {
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    if (!asked) return
    const timer = setTimeout(() => setAsked(false), 4000)
    return () => clearTimeout(timer)
  }, [asked])
  return (
    <button type="button" aria-live="polite" aria-label={name && !asked ? `${label}: ${name}` : undefined} className={`${className} ${asked ? 'btn-ask' : ''}`}
      onClick={() => { if (asked) onConfirm(); setAsked(!asked) }}>
      {asked ? sure : label}
    </button>
  )
}

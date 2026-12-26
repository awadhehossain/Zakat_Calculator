import { useId } from 'react'

interface Props<T extends string> {
  label: string
  hideLabel?: boolean
  value: T | undefined
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A small group of radio buttons drawn as one row of pills. */
export function Choice<T extends string>({ label, hideLabel, value, options, onChange }: Props<T>) {
  const name = useId()
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-2 font-semibold'}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="relative">
            <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-xl" />
            <span className="flex min-h-11 items-center justify-center rounded-xl border border-line px-4 font-semibold transition peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

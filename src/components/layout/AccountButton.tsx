import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '../../store/account'
import { useFlow } from '../../store/flow'
import { useGiving } from '../../store/giving'

/** Hidden completely when accounts are not set up. */
export function AccountButton() {
  const { t } = useTranslation()
  const status = useAccount((s) => s.status)
  const phase = useGiving((s) => s.phase)
  const goTo = useFlow((s) => s.goTo)
  if (status === 'off') return null
  const label = t(status === 'in' ? 'account.open' : 'account.signInShort')
  return (
    <button type="button" className="chip min-w-11 gap-2 px-3 text-[15px] font-semibold" aria-label={label} disabled={phase !== 'idle'} onClick={() => { useGiving.getState().edit(null); goTo('dashboard') }}>
      <UserRound aria-hidden className="size-5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

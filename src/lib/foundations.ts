/** Official zakat pages, each opened and checked on 26 December 2026. The app never shows account or wallet numbers. */
export const FOUNDATIONS = [
  { id: 'assunnah', url: 'https://assunnahfoundation.org/donate/zakat' },
  { id: 'mastul', url: 'https://www.mastul.net/donate/zakat' },
  { id: 'czm', url: 'https://czm-bd.org/czm-payment' },
] as const
export const RECEIVE = ['poor', 'needy', 'debtor', 'traveller', 'path', 'captive'] as const
export const NOT_RECEIVE = ['parents', 'children', 'spouse', 'rich', 'hashim', 'nonMuslim', 'building', 'wages'] as const

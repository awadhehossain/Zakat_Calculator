export const CATEGORY_IDS = [
  'gold', 'silver', 'cash', 'bank', 'certificates',
  'funds', 'lent', 'business', 'shares', 'property',
] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]

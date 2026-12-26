import { beforeEach, describe, expect, it } from 'vitest'
import { bn } from '../i18n/bn'
import { en } from '../i18n/en'
import { CATEGORY_IDS } from '../lib/categories'
import { ASSET_FIELDS, debtFields } from '../lib/fields'
import { buildResult, lotWeight, useCalculation } from './calculation'

const state = () => useCalculation.getState()
beforeEach(() => state().reset())

describe('calculation store', () => {
  it('leaves out a category that is no longer chosen', () => {
    state().setAmount('inHand', 500_000)
    expect(buildResult(['cash'], state()).zakat).toBe(12_500)
    expect(buildResult(['bank'], state()).zakat).toBe(0)
  })
  it('counts only the instalment field that is in use', () => {
    state().setAmount('inHand', 500_000)
    state().setAmount('instalmentsNow', 10_000)
    state().setAmount('instalmentsYear', 120_000)
    expect(buildResult(['cash'], state()).totalDebts).toBe(120_000)
    state().setInstalments('now')
    expect(buildResult(['cash'], state()).totalDebts).toBe(10_000)
  })
  it('counts only the weight unit in use', () => {
    const key = state().lots.gold[0]!.key
    state().editLot('gold', key, { bhori: 2, ana: 8, gram: 11.664 })
    expect(lotWeight(state().lots.gold[0]!)).toBe(2.5)
    state().editLot('gold', key, { unit: 'gram' })
    expect(lotWeight(state().lots.gold[0]!)).toBe(1)
  })
})

it('has text for every field and category in both languages', () => {
  const ids = [...Object.values(ASSET_FIELDS).flat(), ...debtFields('now'), ...debtFields('year')].map((f) => f.id)
  for (const text of [en, bn]) {
    for (const id of ids) expect(text.fields, id).toHaveProperty(id)
    for (const id of CATEGORY_IDS) expect(text.wealth.items, id).toHaveProperty(id)
  }
})

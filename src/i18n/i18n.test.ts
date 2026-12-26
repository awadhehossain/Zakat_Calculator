import { describe, expect, it } from 'vitest'
import { bn } from './bn'
import { en } from './en'

const flatten = (node: object, path = ''): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [[path + key, value]] : flatten(value, `${path}${key}.`),
  )
const slots = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort()

describe('translations', () => {
  const english = new Map(flatten(en))
  const bangla = new Map(flatten(bn))

  it('has the same keys in both languages', () => {
    expect([...bangla.keys()].sort()).toEqual([...english.keys()].sort())
  })

  it('has no empty text and keeps the same placeholders', () => {
    for (const [key, text] of english) {
      expect(text.trim(), key).not.toBe('')
      expect(bangla.get(key)?.trim(), key).not.toBe('')
      expect(slots(bangla.get(key)!), key).toEqual(slots(text))
    }
  })

  it('has real Bangla in every Bangla string', () => {
    for (const [key, text] of bangla) expect(text, key).toMatch(/[\u0980-\u09FF]/)
  })
})

import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { VERSES } from './verses'

/** Fingerprints of the source text. A changed letter or mark in any ayah fails this test. */
const FINGERPRINTS: Record<string, string> = {
  '2:43': '1e1229a629669bc031fbd2321a6966418a415cf386d07f0c4c98cb92debbf15a',
  '2:110': 'd18837b23e9cf233013dcbe0fd13381a64f947deefe32a401c166cf839babf86',
  '2:261': 'ae4dba1b347260bead7a304156c3e9e48047905242b83ec7c929b8e3381ef1cb',
  '2:274': '2d6049e15b8db4b3286e6818b2ce3e5609c2b18809dd73da60bfe70cd4cd5d70',
  '2:276': 'af9fc9f76c07a17e51987d8decb8b70a7a23764b0d9a5a2d82459b447250c3b7',
  '3:92': 'a370837fd7777a2f52e8750a0872d7305a50207f372b95b151038c7c2143800e',
  '9:103': '79a6ee63414ce1cf76f15a5a2d7116fa4439650a72224a697938b833bb96ea61',
  '51:19': '68b3ce499b0cf0003407d606eaae861d93af05229c5ce1403e0e21f9f544ec15',
}

describe('Quran verses', () => {
  it('keeps every ayah exactly as in the source', () => {
    const found = Object.fromEntries(
      VERSES.map((v) => [`${v.surah}:${v.ayah}`, createHash('sha256').update(v.arabic).digest('hex')]),
    )
    expect(found).toEqual(FINGERPRINTS)
  })

  it('uses only standard tanwin marks', () => {
    for (const v of VERSES) expect(v.arabic).not.toMatch(/[\u0656\u0657\u065E]/)
  })

  it('has a name and meaning in both languages', () => {
    for (const v of VERSES) {
      for (const text of [v.name.bn, v.meaning.bn]) expect(text).toMatch(/[\u0980-\u09FF]/)
      for (const text of [v.name.en, v.meaning.en]) expect(text).toMatch(/^[A-Z][\x20-\x7E]+$/)
    }
  })
})

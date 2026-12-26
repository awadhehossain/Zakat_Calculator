import { Box3, PerspectiveCamera, Vector3, type BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import { CATEGORY_IDS } from '../../../lib/categories'
import { itemShape, levelOf, rock, scaleOf } from './itemShapes'
import { BOX, dropHeight, KAABA, placeCamera, SLOTS, STONES, TURN } from './layout'

const camera = placeCamera(new PerspectiveCamera(30, BOX.width / BOX.height))

/** Where a point of the turned stage lands in the drawing */
function inDrawing(x: number, y: number, z: number, turn: number) {
  const p = new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), turn).project(camera)
  return { x: BOX.left + ((p.x + 1) / 2) * BOX.width, y: BOX.top + ((1 - p.y) / 2) * BOX.height }
}
const turns = Array.from({ length: 12 }, (_, i) => TURN.min - 0.13 + (i / 11) * (TURN.max - TURN.min + 0.26))

function coversKaaba(bounds: Box3) {
  return turns.some((turn) => {
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      inDrawing(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z, turn))
    const [xs, ys] = [corners.map((c) => c.x), corners.map((c) => c.y)]
    return Math.max(...xs) > KAABA.left && Math.min(...xs) < KAABA.right && Math.min(...ys) < KAABA.bottom
  })
}

describe('the 3D stage', () => {
  it('lies exactly on the drawn rug', () => {
    expect(inDrawing(0, 0, 0, 0).x).toBeCloseTo(300)
    expect(inDrawing(0, 0, 0, 0).y).toBeCloseTo(507)
    expect(inDrawing(1, 0, 0, 0).x).toBeCloseTo(400, 0)
  })

  it.each(CATEGORY_IDS)('never puts %s in front of the Kaaba, at any size or turn, even while falling', (id) => {
    for (const size of [0, 1 / 6, 1 / 3, 1 / 2, 2 / 3, 5 / 6, 1]) {
      const shape = itemShape(id, levelOf(size))
      const bounds = new Box3()
      for (const g of [shape.matte, shape.metal, shape.glass] as (BufferGeometry | undefined)[]) {
        if (g) bounds.union(new Box3().setFromBufferAttribute(g.getAttribute('position') as never))
      }
      const k = scaleOf(id, size)
      bounds.min.multiplyScalar(k)
      bounds.max.multiplyScalar(k)
      expect(bounds.min.y, 'stands on the rug').toBeGreaterThan(-0.03)
      bounds.translate(new Vector3(SLOTS[id][0], 0, SLOTS[id][1]))
      bounds.max.y += dropHeight(SLOTS[id][0]) // while it falls
      expect(coversKaaba(bounds)).toBe(false)
    }
  })

  it('keeps the stones clear of the Kaaba too', () => {
    for (let i = 0; i < 9; i++) {
      const { at, r } = rock(i)
      const middle = new Vector3(STONES[0] + at[0], at[1], STONES[1] + at[2])
      expect(coversKaaba(new Box3(middle.clone().subScalar(r * 1.6), middle.clone().addScalar(r * 1.6 + dropHeight(STONES[0]))))).toBe(false)
    }
  })
})

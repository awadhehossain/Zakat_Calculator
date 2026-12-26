import {
  BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, LatheGeometry, OctahedronGeometry, TorusGeometry, Vector2,
  type BufferGeometry, type Vector3Tuple,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { CategoryId } from '../../../lib/categories'
import { ball, box, join, ringAlong, tube, type Part } from './build'

/** One thing in the pile. Every shape stands on y = 0 around the middle of its place. */
export interface ItemShape {
  matte?: BufferGeometry
  metal?: BufferGeometry
  glass?: BufferGeometry
  /** Taka signs: [x, y, z, size, colour] */
  signs?: [number, number, number, number, string][]
}

const rounded = (w: number, h: number, d: number, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r)
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** A cast bar, narrower at the top */
function ingot() {
  const g = new BoxGeometry(0.5, 0.2, 0.28).toNonIndexed()
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.8, p.getY(i), p.getZ(i) * 0.62)
  g.computeVertexNormals()
  return g
}
const BARS: Vector3Tuple[] = [[-0.27, 0.1, 0.16], [0.27, 0.1, 0.16], [0, 0.3, 0.1], [-0.27, 0.1, -0.16], [0.27, 0.1, -0.16], [0, 0.3, -0.17]]
/** Neighbours differ a little in shade, so each bar can be told apart. */
const bars = (level: number, shades: [string, string, string]): Part[] =>
  BARS.slice(0, level > 0 ? 6 : 3).map((at, i) => ({ geometry: ingot(), color: shades[i % 3]!, at }))
const coin = (color: string, at: Vector3Tuple, r = 0.13): Part => ({ geometry: new CylinderGeometry(r, r, 0.045, 24), color, at })

function gold(level: number): ItemShape {
  const y = 0.4
  return {
    metal: join([
      ...bars(level, ['#dc9a22', '#e7a72c', '#f0b338']),
      { geometry: new TorusGeometry(0.13, 0.034, 12, 32), color: '#ffc845', at: [0, y + 0.15, 0.02], turn: [0, 0.35, 0] },
      ...range(level * 2).map((i) => coin('#ffc845', [0.58, 0.023 + i * 0.047, 0.32])),
    ]),
    matte: join([{ geometry: new OctahedronGeometry(0.075), color: '#fff6da', at: [0, y + 0.33, 0.02] }]),
  }
}
const silver = (level: number): ItemShape => ({
  metal: join([...bars(level, ['#a9b3c3', '#b6c0ce', '#c2cbd8']), ...range(3 + level * 2).map((i) => coin('#cdd5e0', [0.02 * (i % 2), 0.42 + i * 0.047, 0], 0.16))]),
})

function cash(level: number): ItemShape {
  const count = [3, 6, 8, 10][level]!
  const signs: ItemShape['signs'] = []
  const parts = range(count).flatMap((i): Part[] => {
    // Three in front, three behind, then both sides grow together
    const back = i < 6 ? i >= 3 : i % 2 === 1
    const row = i < 6 ? i % 3 : Math.floor(i / 2)
    const at: Vector3Tuple = [i % 2 ? 0.03 : -0.02, 0.1 + row * 0.2, back ? -0.24 : 0.22]
    if (!back) signs.push([at[0], at[1], at[2] + 0.236, 0.15, '#1f6447'])
    return [
      { geometry: box(0.88, 0.184, 0.44), color: i % 2 ? '#3f9d74' : '#48aa80', at },
      { geometry: box(0.892, 0.012, 0.452), color: '#a4dcc1', at: [at[0], at[1] + 0.03, at[2]] },
      { geometry: box(0.892, 0.012, 0.452), color: '#a4dcc1', at: [at[0], at[1] - 0.035, at[2]] },
      { geometry: box(0.23, 0.194, 0.462), color: '#fff4d6', at },
    ]
  })
  return { matte: join(parts), signs }
}

function bank(level: number): ItemShape {
  return {
    matte: join([
      { geometry: rounded(1, 0.94, 0.8, 0.08), color: '#5b6f95', at: [0, 0.55, 0] },
      { geometry: rounded(0.82, 0.76, 0.1, 0.05), color: '#8295bb', at: [0, 0.55, 0.38] },
      ...[-0.34, 0.34].flatMap((x) => [-0.25, 0.25].map((z): Part => ({ geometry: box(0.16, 0.1, 0.16), color: '#3c4c6d', at: [x, 0.05, z] }))),
      { geometry: new CylinderGeometry(0.22, 0.22, 0.05, 32), color: '#46587d', at: [0, 0.55, 0.44], turn: [Math.PI / 2, 0, 0] },
    ]),
    metal: join([
      { geometry: new TorusGeometry(0.15, 0.024, 10, 32), color: '#f2c66d', at: [0, 0.55, 0.49] },
      ...range(3).map((i): Part => ({ geometry: box(0.36, 0.035, 0.03), color: '#f2c66d', at: [0, 0.55, 0.49], turn: [0, 0, (i * Math.PI) / 3] })),
      ...range(level * 3).map((i) => coin('#ffc845', [-0.24 + (i % 3) * 0.24, 1.045 + Math.floor(i / 3) * 0.047, 0.05], 0.12)),
    ]),
  }
}

const certificates = (level: number): ItemShape => ({
  matte: join([
    ...range(2 + level).map((i): Part => ({ geometry: box(0.8, 0.03, 0.55), color: i % 2 ? '#dcc894' : '#fffaf0', at: [0, 0.015 + i * 0.031, 0.05], turn: [0, i * 0.12 - 0.12, 0] })),
    { geometry: box(0.8, 0.6, 0.035), color: '#b98f3e', at: [0, 0.4 + level * 0.03, -0.1], turn: [-0.2, 0, 0] },
    { geometry: box(0.74, 0.54, 0.035), color: '#fffaf0', at: [0, 0.4 + level * 0.03, -0.092], turn: [-0.2, 0, 0] },
    ...[0.16, 0.06, -0.04].map((y, i): Part => ({ geometry: box(i === 2 ? 0.3 : 0.54, 0.028, 0.035), color: '#b7a986', at: [i === 2 ? -0.12 : 0, 0.4 + level * 0.03 + y, -0.087 - y * 0.2], turn: [-0.2, 0, 0] })),
    { geometry: new CylinderGeometry(0.085, 0.085, 0.04, 24), color: '#d5573f', at: [0.22, 0.28 + level * 0.03, -0.045], turn: [Math.PI / 2 - 0.2, 0, 0] },
    ...range(1 + Math.min(level, 2)).flatMap((i): Part[] => {
      const at: Vector3Tuple = [-0.05 + i * 0.03, 0.12 + level * 0.031, 0.32 - i * 0.15]
      return [
        { geometry: new CylinderGeometry(0.06, 0.06, 0.6, 18), color: '#fff3d6', at, turn: [0, 0.15, Math.PI / 2] },
        { geometry: new CylinderGeometry(0.065, 0.065, 0.07, 18), color: '#b2402f', at, turn: [0, 0.15, Math.PI / 2] },
      ]
    }),
  ]),
})

const lent = (level: number): ItemShape => ({
  matte: join(range(1 + level).flatMap((i): Part[] => {
    const lean = -0.14
    const [x, z] = [(i % 2 ? 0.07 : -0.03) * (i > 0 ? 1 : 0), 0.15 - i * 0.13]
    const y = 0.29 + i * 0.03
    return [
      { geometry: rounded(0.82, 0.56, 0.07, 0.025), color: i % 2 ? '#e6cf9f' : '#f0dcb4', at: [x, y, z], turn: [lean, 0, 0] },
      ...(i === 0 ? [
        { geometry: tube([[-0.38, 0.24, 0.045], [0, 0.0, 0.05], [0.38, 0.24, 0.045]].map((p) => [p[0], p[1], p[2]] as Vector3Tuple), 0.012, 6), color: '#b98f4e', at: [x, y, z], turn: [lean, 0, 0] } satisfies Part,
        { geometry: new CylinderGeometry(0.1, 0.1, 0.035, 24), color: '#b2402f', at: [x, y + 0.03, z + 0.055], turn: [Math.PI / 2 + lean, 0, 0] } satisfies Part,
        { geometry: new TorusGeometry(0.055, 0.012, 8, 20), color: '#ffd9a8', at: [x, y + 0.03, z + 0.076], turn: [lean, 0, 0] } satisfies Part,
      ] : []),
    ]
  })),
})

const CRATES: Vector3Tuple[] = [[-0.26, 0, 0.12], [0.27, 0, 0.12], [0, 0.49, 0.1], [-0.26, 0, -0.4], [0.27, 0, -0.4], [0.03, 0.49, -0.4]]
const business = (level: number): ItemShape => ({
  matte: join(CRATES.slice(0, 3 + level).flatMap(([x, y, z], i): Part[] => [
    { geometry: box(0.46, 0.46, 0.46), color: i % 2 ? '#c78d4e' : '#d09a5c', at: [x, y + 0.24, z] },
    ...[-0.21, 0.21].flatMap((s): Part[] => [
      { geometry: box(0.49, 0.06, 0.49), color: '#9c6630', at: [x, y + 0.24 + s, z] },
      { geometry: box(0.06, 0.46, 0.488), color: '#9c6630', at: [x + s, y + 0.24, z] },
    ]),
    { geometry: box(0.5, 0.055, 0.478), color: '#a9733a', at: [x, y + 0.24, z], turn: [0, 0, 0.72] },
  ])),
})

function shares(level: number): ItemShape {
  const count = 3 + Math.min(level, 2)
  const step = 0.84 / count
  const height = (i: number) => 0.24 + (i / (count - 1)) * (0.45 + level * 0.1)
  const line = range(count).map((i): Vector3Tuple => [-0.42 + step * (i + 0.5), height(i) + 0.16, 0.05])
  const end = line.at(-1)!
  return {
    matte: join([
      { geometry: rounded(1, 0.08, 0.42, 0.03), color: '#46587d', at: [0, 0.04, 0] },
      ...range(count).map((i): Part => ({ geometry: rounded(step * 0.74, height(i), 0.26, 0.03), color: ['#7fcfab', '#58b18a', '#3f9d74', '#2f8661', '#236b4d'][i]!, at: [-0.42 + step * (i + 0.5), 0.08 + height(i) / 2, 0] })),
    ]),
    metal: join([
      { geometry: tube(line, 0.026, 10), color: '#ffc04a' },
      { geometry: new ConeGeometry(0.075, 0.17, 18), color: '#ffc04a', at: [end[0] + 0.04, end[1] + 0.07, 0.05], turn: [0, 0, -0.6] },
    ]),
  }
}

function property(level: number): ItemShape {
  const floors = 3 + level
  const top = 0.12 + floors * 0.36
  return {
    matte: join([
      { geometry: box(0.94, 0.1, 0.8), color: '#c9b390', at: [0, 0.05, 0] },
      { geometry: box(0.8, top - 0.1, 0.66), color: '#e8b98d', at: [0, 0.1 + (top - 0.1) / 2, 0] },
      { geometry: new ConeGeometry(0.66, 0.36, 4).rotateY(Math.PI / 4), color: '#b2573f', at: [0, top + 0.18, 0], scale: [1, 1, 0.86] },
      ...range(floors).flatMap((f): Part[] => {
        const y = 0.12 + f * 0.36 + 0.2
        return [
          { geometry: box(0.83, 0.03, 0.69), color: '#cf9c6e', at: [0, y + 0.17, 0] },
          ...(f === 0 ? [-0.27, 0.27] : [-0.25, 0, 0.25]).map((x): Part => ({ geometry: box(0.15, 0.18, 0.02), color: '#fff1c4', at: [x, y, 0.335] })),
          ...[-0.16, 0.16].map((z): Part => ({ geometry: box(0.02, 0.18, 0.15), color: '#fff1c4', at: [-0.405, y, z] })),
        ]
      }),
      { geometry: box(0.18, 0.3, 0.03), color: '#7c4a2d', at: [0, 0.25, 0.335] },
      { geometry: tube([[0.4, 0.98, 0.3], [0.5, 0.95, 0.42], [0.46, 0.84, 0.45]], 0.012, 6), color: '#8a5f12' },
      { geometry: rounded(0.36, 0.36, 0.05, 0.05), color: '#0e6a54', at: [0.44, 0.62, 0.46], turn: [0, 0, 0.12] },
    ]),
    signs: [[0.44, 0.62, 0.49, 0.26, '#ffffff']],
  }
}

function funds(level: number): ItemShape {
  const fill = 0.2 + level * 0.12
  const outline = [[0, 0], [0.3, 0], [0.38, 0.06], [0.4, 0.25], [0.38, 0.5], [0.29, 0.66], [0.27, 0.72]].map(([r, y]) => new Vector2(r, y))
  return {
    glass: new LatheGeometry(outline, 36),
    metal: join([
      ...range(11).map((i): Part => {
        const a = i * 2.4
        const r = i ? 0.1 + (i % 3) * 0.06 : 0
        return { geometry: new CylinderGeometry(0.1, 0.1, 0.03, 20), color: i % 2 ? '#ffd66e' : '#f7bd45', at: [Math.sin(a) * r, 0.05 + fill, Math.cos(a) * r], turn: [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5] }
      }),
    ]),
    matte: join([
      { geometry: new CylinderGeometry(0.365, 0.33, fill, 28), color: '#f0b12f', at: [0, 0.03 + fill / 2, 0] },
      ...range(Math.floor(fill / 0.06)).map((i): Part => ({ geometry: new CylinderGeometry(0.368, 0.368, 0.01, 28), color: '#d18f1c', at: [0, 0.07 + i * 0.06, 0] })),
      { geometry: new CylinderGeometry(0.31, 0.31, 0.13, 32), color: '#0e6a54', at: [0, 0.78, 0] },
      { geometry: ringAlong([0, 0.73, 0], [0, 1, 0], 0.3, 0.02), color: '#0a4f3f' },
      { geometry: ball(0.05, 12), color: '#f2c66d', at: [0, 0.87, 0] },
    ]),
  }
}

const BUILD: Record<CategoryId, (level: number) => ItemShape> = { gold, silver, cash, bank, certificates, funds, lent, business, shares, property }
const made = new Map<string, ItemShape>()

export const LEVELS = 4
export const levelOf = (size: number) => Math.round(size * (LEVELS - 1))
export const scaleOf = (id: CategoryId, size: number) => (LOW.has(id) ? 0.95 : 1.05) * (0.88 + 0.24 * size)
/** These stand on the Kaaba's side, so they stay a little smaller. */
const LOW = new Set<CategoryId>(['gold', 'silver', 'certificates', 'lent'])

export function itemShape(id: CategoryId, level: number): ItemShape {
  const key = `${id}${level}`
  let shape = made.get(key)
  if (!shape) made.set(key, (shape = BUILD[id](level)))
  return shape
}

const ROCKS: [number, number, number, number][] = [
  [0, 0, 0, 0.2], [0.33, 0, 0.08, 0.17], [-0.3, 0, 0.1, 0.16], [0.12, 0, 0.32, 0.15], [-0.14, 0, 0.36, 0.13],
  [0.13, 0.24, 0.08, 0.16], [-0.13, 0.23, 0.13, 0.14], [0.45, 0, 0.36, 0.12], [0.02, 0.4, 0.12, 0.12],
]
export function rock(i: number) {
  const [x, y, z, r] = ROCKS[i % ROCKS.length]!
  return { at: [x, y, z] as Vector3Tuple, r }
}
export function rockShape() {
  const g = new DodecahedronGeometry(1, 0)
  g.scale(1.1, 0.82, 1).translate(0, 0.72, 0)
  return g
}

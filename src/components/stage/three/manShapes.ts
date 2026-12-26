import { CapsuleGeometry, CylinderGeometry, LatheGeometry, OctahedronGeometry, SplineCurve, TorusGeometry, Vector2, type Vector3Tuple } from 'three'
import { ball, join, once, patch, ringAlong, tube, type Part } from './build'

/** An original cartoon of an everyday man. Feet at 0, about 3.7 units tall, facing +z. */
const SKIN = '#dba274'
const SKIN_SHADE = '#c88d62'
const HAIR = '#2c1e18'
const CLOTH = '#fffdf8'
const CREAM = '#f4ecd8'
const TROUSER = '#dfe3e8'
const BRASS = '#d9a441'
const HEAD: Vector3Tuple = [0.57, 0.64, 0.55]

const DEPTH = 0.74
/** Outline of the panjabi from hem to neck: [radius, height] */
const OUTLINE = new SplineCurve(
  ([[0.86, 0.5], [0.85, 0.6], [0.81, 1], [0.75, 1.5], [0.67, 1.95], [0.56, 2.2], [0.4, 2.35], [0.25, 2.42]] as const).map(([r, y]) => new Vector2(r, y)),
)
const lathe = (points: (readonly [number, number])[], sides = 48) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), sides)

function robe() {
  const g = new LatheGeometry(OUTLINE.getPoints(40), 72)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    // Soft folds, deepest at the hem
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const k = 1 + Math.sin(Math.atan2(x, z) * 9) * 0.022 * Math.max(0, 1 - (y - 0.5) / 1.5)
    p.setXYZ(i, x * k, y, z * k)
  }
  g.computeVertexNormals()
  return g.scale(1, 1, DEPTH)
}

function placket() {
  const strip = OUTLINE.getPoints(60).filter((p) => p.y > 1.42).map((p) => new Vector2(p.x * 1.012 + 0.006, p.y))
  return new LatheGeometry(strip, 8, -0.19, 0.38).scale(1, 1, DEPTH)
}
const frontOf = (y: number) => {
  const p = OUTLINE.getPoints(200).reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a))
  return p.x * DEPTH
}

export const bodyShape = once(() => join([
  ...[-0.27, 0.27].flatMap((x): Part[] => [
    { geometry: ball(1), color: '#6d4527', at: [x, 0.08, 0.1], scale: [0.2, 0.09, 0.31] },
    { geometry: new CylinderGeometry(0.2, 0.17, 0.62, 20), color: TROUSER, at: [x, 0.38, 0] },
  ]),
  { geometry: robe(), color: CLOTH },
  { geometry: new TorusGeometry(0.862, 0.018, 8, 72), color: BRASS, at: [0, 0.53, 0], turn: [Math.PI / 2, 0, 0], scale: [1, DEPTH, 1] },
  { geometry: placket(), color: CREAM },
  ...[1.62, 1.84, 2.06].map((y): Part => ({ geometry: ball(0.038, 10), color: BRASS, at: [0, y, frontOf(y) + 0.012] })),
  { geometry: new CylinderGeometry(0.19, 0.22, 0.3, 24), color: SKIN_SHADE, at: [0, 2.46, 0] },
  { geometry: new TorusGeometry(0.245, 0.05, 10, 32), color: CLOTH, at: [0, 2.42, 0], turn: [Math.PI / 2 - 0.12, 0, 0] },
  { geometry: new TorusGeometry(0.25, 0.014, 8, 32), color: BRASS, at: [0, 2.465, 0], turn: [Math.PI / 2 - 0.12, 0, 0] },
  // resting arm
  { geometry: ball(0.175), color: CLOTH, at: [-0.5, 2.06, 0] },
  { geometry: tube([[-0.5, 2.06, 0], [-0.7, 1.92, 0.01], [-0.83, 1.72, 0.02]], 0.172), color: CLOTH },
  // upper part of the waving arm
  { geometry: ball(0.175), color: CLOTH, at: [0.5, 2.05, 0] },
  { geometry: tube([[0.5, 2.05, 0], [0.76, 1.88, 0.03], [1, 1.78, 0.08]], 0.172), color: CLOTH },
]))

/** The resting forearm. It rises to the chest in the quiet moment after giving. */
export const REST_ELBOW: Vector3Tuple = [-0.83, 1.72, 0.02]
export const REST_HAND: Vector3Tuple = [-0.075, -0.66, 0.13]
export const HEART_HAND: Vector3Tuple = [0.6, 0.34, 0.6]
export const restForearmShape = once(() => join([
  { geometry: ball(0.172), color: CLOTH },
  { geometry: tube([[0, 0, 0], [-0.045, -0.25, 0.04], [-0.07, -0.5, 0.1]], 0.17), color: CLOTH },
  { geometry: ringAlong([-0.07, -0.5, 0.1], [-0.08, -1, 0.2], 0.162, 0.02), color: BRASS },
  { geometry: ball(0.155), color: SKIN, at: [-0.075, -0.66, 0.13], scale: [0.85, 1.1, 0.95] },
  { geometry: new CapsuleGeometry(0.045, 0.1, 4, 10), color: SKIN, at: [0.03, -0.64, 0.22], turn: [0.3, 0, 0.35] },
]))

/** The forearm turns around this point when he waves. */
export const ELBOW: Vector3Tuple = [1, 1.78, 0.08]
export const forearmShape = once(() => join([
  { geometry: ball(0.172), color: CLOTH },
  { geometry: tube([[0, 0, 0], [0.09, 0.3, 0.03], [0.16, 0.58, 0.06]], 0.165), color: CLOTH },
  { geometry: ringAlong([0.16, 0.58, 0.06], [0.2, 1, 0.1], 0.155, 0.02), color: BRASS },
  { geometry: ball(0.165), color: SKIN, at: [0.2, 0.76, 0.08], scale: [1, 1.1, 0.62] },
  ...([[-0.115, 0.99, 0.3], [-0.035, 1.05, 0.1], [0.05, 1.05, -0.1], [0.13, 0.99, -0.28]] as const).map(([x, y, lean]): Part => (
    { geometry: new CapsuleGeometry(0.046, 0.2, 4, 10), color: SKIN, at: [0.215 + x, y - 0.03, 0.09], turn: [0, 0, lean] })),
  { geometry: new CapsuleGeometry(0.05, 0.13, 4, 10), color: SKIN, at: [0.035, 0.82, 0.1], turn: [0, 0, 0.95] },
]))

const onFace = (angle: number, height: number, out = 0): Vector3Tuple => {
  const [a, h] = [(angle * Math.PI) / 180, (height * Math.PI) / 180]
  return [Math.cos(h) * Math.sin(a) * (HEAD[0] + out), Math.sin(h) * (HEAD[1] + out), Math.cos(h) * Math.cos(a) * (HEAD[2] + out)]
}
const ease = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const smile = (width: number, lift: number, depth: number, out: number) =>
  patch(HEAD, -width, width, (a) => lift - 2.5 * (1 - (a / width) ** 2), (a) => lift - depth * (1 - (a / width) ** 2), () => out, 24, 6)

/** Built around the middle of the head. */
export const headShape = once(() => join([
  { geometry: ball(1, 40), color: SKIN, scale: HEAD },
  ...[-1, 1].flatMap((side): Part[] => [
    { geometry: ball(0.12), color: SKIN_SHADE, at: [side * 0.57, 0.03, -0.02], scale: [0.55, 1.05, 0.85] },
    { geometry: tube([onFace(side * 9, 17, 0.02), onFace(side * 21, 21.5, 0.025), onFace(side * 34, 17, 0.02)], 0.027, 8), color: HAIR },
  ]),
  { geometry: ball(0.085), color: SKIN_SHADE, at: onFace(0, -9, 0.02), scale: [0.85, 1, 0.9] },
  // hair at the back
  { geometry: patch(HEAD, 82, 278, () => 32, () => -22, (_, down) => 0.045 * Math.sin(Math.PI * Math.min(1, down * 0.95 + 0.05))), color: HAIR },
  // beard with moustache
  {
    geometry: patch(HEAD, -102, 102, (a) => -23 + 33 * ease(24, 82, Math.abs(a)), () => -88,
      (a, down) => -0.012 + Math.sin(Math.PI * Math.min(0.5, down * 1.6)) * (0.1 - 0.045 * ease(35, 100, Math.abs(a))) + 0.05 * down, 60, 22),
    color: HAIR,
  },
  { geometry: smile(24, -33, 19, 0.128), color: '#7a2f25' },
  // tupi
  { geometry: lathe([[0.555, 0.2], [0.585, 0.215], [0.59, 0.37], [0.57, 0.41]]), color: CREAM, turn: [-0.07, 0, 0], scale: [1, 1, 0.97] },
  { geometry: lathe([[0.575, 0.4], [0.555, 0.49], [0.49, 0.585], [0.36, 0.655], [0.18, 0.69], [0, 0.7]]), color: CLOTH, turn: [-0.07, 0, 0], scale: [1, 1, 0.97] },
  ...[0.215, 0.4].map((y): Part => ({ geometry: new TorusGeometry(0.585, 0.014, 8, 48), color: BRASS, at: [0, y, -0.015], turn: [Math.PI / 2 - 0.07, 0, 0], scale: [1, 0.97, 1] })),
  ...Array.from({ length: 14 }, (_, i): Part => {
    const a = (i / 14) * Math.PI * 2
    return { geometry: new OctahedronGeometry(0.05), color: BRASS, at: [Math.sin(a) * 0.588, 0.305 + Math.cos(a) * 0.04, Math.cos(a) * 0.57 - 0.02], turn: [0, a, 0], scale: [1.15, 0.8, 0.25] }
  }),
]))
export const teethShape = once(() => smile(21.5, -33.8, 15.5, 0.137))
export const HEAD_AT: Vector3Tuple = [0, 3.02, 0.02]

export const eyesShape = once(() => join([-1, 1].flatMap((side): Part[] => [
  { geometry: ball(1, 16), color: '#21160f', at: onFace(side * 21, 0, -0.005), scale: [0.068, 0.092, 0.04] },
  { geometry: ball(0.024, 10), color: '#ffffff', at: [side * 0.2 + 0.024, 0.035, 0.548] },
])))

export const CHEEKS = [-1, 1].map((side) => ({ at: onFace(side * 36, -15, 0.004), turn: [0.26, (side * 36 * Math.PI) / 180, 0] as Vector3Tuple }))

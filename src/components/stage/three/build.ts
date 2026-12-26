import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Euler, Matrix4, Quaternion,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Vector3Tuple,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export interface Part {
  geometry: BufferGeometry
  color: string
  at?: Vector3Tuple
  turn?: Vector3Tuple
  scale?: Vector3Tuple | number
}

/** Joins many small coloured shapes into one mesh, so a whole object costs one draw call. */
export function join(parts: Part[]): BufferGeometry {
  const flat = parts.map(({ geometry, color, at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone()
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
    const size = typeof scale === 'number' ? new Vector3(scale, scale, scale) : new Vector3(...scale)
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), size))
    const { r, g: green, b } = new Color(color)
    const count = g.getAttribute('position').count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([r, green, b], i * 3)
    g.setAttribute('color', new BufferAttribute(colors, 3))
    return g
  })
  const merged = mergeGeometries(flat)
  flat.forEach((g) => g.dispose())
  merged.computeBoundingBox()
  merged.computeBoundingSphere()
  return merged
}

export const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d)
export const ball = (r: number, detail = 20) => new SphereGeometry(r, detail, Math.ceil(detail * 0.7))

/** A round sleeve, finger or rope along some points. */
export const tube = (points: Vector3Tuple[], radius: number, sides = 14) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), Math.max(8, points.length * 6), radius, sides)

/** A ring whose hole faces along `direction`. */
export function ringAlong(at: Vector3Tuple, direction: Vector3Tuple, radius: number, thickness: number) {
  const g = new TorusGeometry(radius, thickness, 8, 28)
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(...direction).normalize()))
  return g.translate(...at)
}

const rad = Math.PI / 180

/**
 * A piece of an egg-shaped surface, such as a beard on a face.
 * Angles are in degrees: 0 looks at the viewer, and up is positive.
 */
export function patch(
  radii: Vector3Tuple, from: number, to: number,
  top: (angle: number) => number, bottom: (angle: number) => number,
  puff: (angle: number, down: number) => number, columns = 36, rows = 14,
) {
  const points: number[] = []
  const index: number[] = []
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= columns; c++) {
      const angle = from + ((to - from) * c) / columns
      const down = r / rows
      const height = (top(angle) + (bottom(angle) - top(angle)) * down) * rad
      const k = 1 + puff(angle, down)
      points.push(
        Math.cos(height) * Math.sin(angle * rad) * radii[0] * k,
        Math.sin(height) * radii[1] * k,
        Math.cos(height) * Math.cos(angle * rad) * radii[2] * k,
      )
      if (r < rows && c < columns) {
        const a = r * (columns + 1) + c
        const under = a + columns + 1
        index.push(a, under, a + 1, a + 1, under, under + 1)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/** Keeps one copy of each built shape for the life of the page. */
export function once<T>(build: () => T) {
  let made: T | undefined
  return () => (made ??= build())
}

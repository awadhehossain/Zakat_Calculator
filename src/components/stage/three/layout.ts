import { PerspectiveCamera } from 'three'
import type { CategoryId } from '../../../lib/categories'

/**
 * The 3D stage lies exactly over the drawn scenery. 1 unit is 100 units of the drawing,
 * and the middle of the rug is at (300, 507) in it.
 */
export const BOX = { left: -50, top: 30, width: 700, height: 570 }
const CENTRE = { x: 300, y: 507 }
const TILT = Math.asin(0.195) // the rug is drawn with this flattening
const DISTANCE = 15

export function placeCamera(camera: PerspectiveCamera) {
  camera.fov = (2 * Math.atan(BOX.height / 200 / DISTANCE) * 180) / Math.PI
  camera.near = 5
  camera.far = 40
  camera.position.set(0, DISTANCE * Math.sin(TILT), DISTANCE * Math.cos(TILT))
  camera.lookAt(0, 0, 0)
  // It looks straight at the rug, and the picture is then shifted, so the tilt of the rug stays the drawn one.
  camera.setViewOffset(BOX.width, BOX.height, 0, BOX.top + BOX.height / 2 - CENTRE.y, BOX.width, BOX.height)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera
}

/** Where the drawn Kaaba and the people around it stand. Nothing in the pile may cover it. */
export const KAABA = { left: 28, right: 172, bottom: 380 }

/** How far the user can turn the stage, in radians. Less to the left, so the man never passes the Kaaba. */
export const TURN = { min: -0.24, max: 0.5 }

export const MAN = { x: 0.1, z: 0.8 }

/** Fixed places on the rug [x, z]. Low things on the left, tall things on the right and at the back. */
export const SLOTS: Record<CategoryId, readonly [number, number]> = {
  gold: [-1.5, 0.95],
  silver: [-2.35, 0.3],
  certificates: [-1.35, -0.2],
  lent: [-2.15, -0.85],
  cash: [1.35, 1.25],
  funds: [2.3, 0.85],
  shares: [1.75, 0.1],
  business: [2.5, -0.5],
  bank: [1.2, -0.85],
  property: [2, -1.6],
}
/** How high a thing starts its fall. On the Kaaba's side it only hops, so it does not pass in front of it. */
export const dropHeight = (x: number) => (x < 0 ? 0.12 : 3.4)

/** Where the donation box and the plant appear in the giving moment, both on the open side */
export const BOX_AT = [0.62, 2.1] as const
export const PLANT_AT = [-0.2, 2.3] as const

export const STONES = [-0.95, 1.75] as const

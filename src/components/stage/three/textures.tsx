import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { CanvasTexture, SRGBColorSpace, type Texture } from 'three'
import { RugTop } from '../../scene/Rug'
import { once } from './build'

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function canvasOf(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return [canvas, canvas.getContext('2d')!] as const
}

/** Paints the same rug as the drawing, seen from above, onto a texture. */
export const rugTexture = once(async (): Promise<Texture> => {
  const holder = document.createElement('div')
  const root = createRoot(holder)
  flushSync(() => root.render(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="-315 -315 630 630" width="1024" height="1024"><RugTop /></svg>,
  ))
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(holder.innerHTML)}`
  root.unmount()
  await image.decode()
  const [canvas, pen] = canvasOf(1024)
  pen.drawImage(image, 0, 0, 1024, 1024)
  return toTexture(canvas)
})

/** A white taka sign. The material gives it its colour. */
export const takaTexture = once(async (): Promise<Texture> => {
  const font = "700 100px 'Hind Siliguri', sans-serif"
  await document.fonts.load(font, '৳').catch(() => undefined)
  const [canvas, pen] = canvasOf(128)
  pen.font = font
  pen.fillStyle = '#fff'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText('৳', 64, 70)
  return toTexture(canvas)
})

/** Warm light on the rug in the scene of barakah */
export const glowTexture = once((): Texture => {
  const [canvas, pen] = canvasOf(128)
  const glow = pen.createRadialGradient(64, 64, 4, 64, 64, 64)
  glow.addColorStop(0, 'rgba(255,226,140,.95)')
  glow.addColorStop(0.5, 'rgba(255,205,92,.45)')
  glow.addColorStop(1, 'rgba(255,190,70,0)')
  pen.fillStyle = glow
  pen.fillRect(0, 0, 128, 128)
  return toTexture(canvas)
})

/** A soft round shadow for the floor under the rug */
export const shadowTexture = once((): Texture => {
  const [canvas, pen] = canvasOf(128)
  const glow = pen.createRadialGradient(64, 64, 40, 64, 64, 64)
  glow.addColorStop(0, 'rgba(0,0,0,.42)')
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  pen.fillStyle = glow
  pen.fillRect(0, 0, 128, 128)
  return toTexture(canvas)
})

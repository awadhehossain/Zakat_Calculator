import { drawReport } from './draw'
import type { Report } from './model'
import { writePdf } from './pdf'

const jpegOf = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('No picture'))), 'image/jpeg', 0.92))

export function saveFile(blob: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000)
}

/** Everything happens on the device. Nothing is sent anywhere. */
export async function downloadReport(report: Report, name: string) {
  const pages = await drawReport(report)
  const pictures = await Promise.all(pages.map(async (canvas) => ({
    jpeg: new Uint8Array(await (await jpegOf(canvas)).arrayBuffer()), width: canvas.width, height: canvas.height,
  })))
  saveFile(new Blob([writePdf(pictures, report.title)], { type: 'application/pdf' }), name)
}

/** Prints the same pages through the browser. */
export async function printReport(report: Report) {
  const pages = await drawReport(report)
  const holder = document.createElement('div')
  holder.className = 'print-pages'
  await Promise.all(pages.map(async (canvas) => {
    const image = new Image()
    image.src = canvas.toDataURL('image/jpeg', 0.92)
    holder.append(image)
    await image.decode()
  }))
  document.body.append(holder)
  addEventListener('afterprint', () => holder.remove(), { once: true })
  print()
}

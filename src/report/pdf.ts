export interface PdfPage { jpeg: Uint8Array; width: number; height: number }

const A4 = { width: 595.28, height: 841.89 }
const text = (value: string) => {
  let hex = 'FEFF'
  for (let i = 0; i < value.length; i++) hex += value.charCodeAt(i).toString(16).padStart(4, '0')
  return `<${hex.toUpperCase()}>`
}

/** Writes a small PDF with one full-page picture per page. */
export function writePdf(pages: PdfPage[], title: string): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const offsets: number[] = []
  let size = 0
  const add = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part
    chunks.push(bytes)
    size += bytes.length
  }
  const object = (id: number, body: string, stream?: Uint8Array) => {
    offsets[id] = size
    add(`${id} 0 obj\n${body}\n`)
    if (stream) { add('stream\n'); add(stream); add('\nendstream\n') }
    add('endobj\n')
  }

  add('%PDF-1.4\n')
  add(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]))
  const first = 4
  object(1, `<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>`)
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${first + i * 3} 0 R`).join(' ')}] >>`)
  object(3, `<< /Title ${text(title)} >>`)
  pages.forEach((page, i) => {
    const id = first + i * 3
    const draw = encoder.encode(`q ${A4.width} 0 0 ${A4.height} 0 0 cm /P Do Q`)
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.width} ${A4.height}] /Resources << /XObject << /P ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`)
    object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>`, page.jpeg)
    object(id + 2, `<< /Length ${draw.length} >>`, draw)
  })

  const start = size
  const count = offsets.length
  add(`xref\n0 ${count}\n0000000000 65535 f \n`)
  for (let id = 1; id < count; id++) add(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`)
  add(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${start}\n%%EOF\n`)

  const file = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) { file.set(chunk, at); at += chunk.length }
  return file
}

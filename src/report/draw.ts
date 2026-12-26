import type { Report } from './model'

/** A4 at 200 dots per inch. The browser shapes the letters, so Bangla conjuncts come out right. */
const WIDTH = 1654
const HEIGHT = 2339
const SIDE = 130
const BOTTOM = HEIGHT - 190
const INK = '#17332f'
const MUTED = '#4c655f'
const LINE = '#dfd5be'
const GREEN = '#0e6a54'
const WELL = '#f5efe0'
const BRASS = '#8a5f12'

const FAMILY = "'Plus Jakarta Sans Variable', 'Hind Siliguri', sans-serif"
const font = (size: number, weight = 400) => `${weight} ${size}px ${FAMILY}`

async function loadFonts() {
  await Promise.all([400, 600, 700].flatMap((w) => [document.fonts.load(font(30, w), 'যাকাত ৳১২'), document.fonts.load(font(30, w), 'Zakat 12')]))
}

function wrap(pen: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const longer = line ? `${line} ${word}` : word
    if (line && pen.measureText(longer).width > width) {
      lines.push(line)
      line = word
    } else line = longer
  }
  if (line) lines.push(line)
  return lines
}

export async function drawReport(report: Report): Promise<HTMLCanvasElement[]> {
  await loadFonts()
  const pages: HTMLCanvasElement[] = []
  let pen!: CanvasRenderingContext2D
  let y = 0

  const newPage = () => {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    pen = canvas.getContext('2d', { alpha: false })!
    pen.fillStyle = '#ffffff'
    pen.fillRect(0, 0, WIDTH, HEIGHT)
    pen.textBaseline = 'alphabetic'
    pages.push(canvas)
    y = 130
  }
  const room = (needed: number) => { if (y + needed > BOTTOM) newPage() }
  const write = (text: string, x: number, at: number, size: number, weight = 400, color = INK, align: CanvasTextAlign = 'left') => {
    pen.font = font(size, weight)
    pen.fillStyle = color
    pen.textAlign = align
    pen.fillText(text, x, at)
  }
  const rule = (at: number, color = LINE) => { pen.fillStyle = color; pen.fillRect(SIDE, at, WIDTH - SIDE * 2, 2) }

  newPage()
  // heading
  pen.fillStyle = GREEN
  pen.fillRect(0, 0, WIDTH, 24)
  write(report.app, SIDE, 128, 30, 600, GREEN)
  write(report.title, SIDE, 205, 60, 700)
  y = 262
  if (report.name) { write(report.name, SIDE, y, 34, 600); y += 50 }
  write(report.dates, SIDE, y, 28, 400, MUTED)
  y += 50

  // the answer
  pen.font = font(28)
  const note = wrap(pen, report.headline.note, WIDTH - SIDE * 2 - 100)
  const tall = 200 + note.length * 42
  pen.fillStyle = WELL
  pen.beginPath()
  pen.roundRect(SIDE, y, WIDTH - SIDE * 2, tall, 28)
  pen.fill()
  write(report.headline.label, SIDE + 50, y + 66, 32, 600, MUTED)
  write(report.headline.value, SIDE + 50, y + 156, 84, 700, BRASS)
  note.forEach((line, i) => write(line, SIDE + 50, y + 212 + i * 42, 28, 400, INK))
  y += tall + 68

  for (const section of report.sections) {
    room(210)
    write(section.title, SIDE, y, 36, 700, GREEN)
    y += 22
    rule(y, GREEN)
    y += 12
    for (const row of section.rows) {
      pen.font = font(24)
      const detail = row.detail ? wrap(pen, row.detail, 900) : []
      const height = 54 + detail.length * 34
      room(height)
      if (row.strong) rule(y)
      write(row.name, SIDE, y + 42, 30, row.strong ? 700 : 400)
      write(row.value, WIDTH - SIDE, y + 42, 30, row.strong ? 700 : 600, INK, 'right')
      detail.forEach((line, i) => write(line, SIDE, y + 78 + i * 34, 24, 400, MUTED))
      y += height
    }
    y += 54
  }

  /** Writes one list and returns where it ends. With `measure` it only works out the height. */
  const bullets = (list: { title: string; items: string[] }, x: number, width: number, top: number, measure = false) => {
    let at = top
    if (!measure) write(list.title, x, at, 32, 700, GREEN)
    at += 14
    for (const item of list.items) {
      pen.font = font(24)
      const lines = wrap(pen, item, width - 34)
      if (!measure) {
        pen.fillStyle = BRASS
        pen.beginPath()
        pen.arc(x + 8, at + 24, 5, 0, Math.PI * 2)
        pen.fill()
        lines.forEach((line, i) => write(line, x + 34, at + 32 + i * 35, 24))
      }
      at += lines.length * 35 + 7
    }
    return at
  }
  const full = WIDTH - SIDE * 2
  const column = (full - 60) / 2
  room(bullets(report.rules, SIDE, full, 0, true))
  y = bullets(report.rules, SIDE, full, y) + 54
  room(Math.max(...report.lists.map((list) => bullets(list, SIDE, column, 0, true))))
  report.lists.forEach((list, i) => bullets(list, SIDE + i * (column + 60), column, y))

  pages.forEach((page, i) => {
    pen = page.getContext('2d', { alpha: false })!
    rule(HEIGHT - 142)
    pen.font = font(23)
    wrap(pen, report.footer, WIDTH - SIDE * 2 - 130).forEach((line, k) => write(line, SIDE, HEIGHT - 98 + k * 32, 23, 400, MUTED))
    write(`${i + 1} / ${pages.length}`, WIDTH - SIDE, HEIGHT - 98, 23, 600, MUTED, 'right')
  })
  return pages
}

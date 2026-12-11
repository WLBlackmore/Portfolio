export class Grid {
  constructor(cols, rows) {
    this.cols = cols
    this.rows = rows
    this.cells = new Map()
  }

  clear() {
    this.cells.clear()
  }

  get(x, y) {
    return this.cells.get(y * this.cols + x)?.glyph ?? ' '
  }

  set(x, y, glyph, color) {
    if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return
    this.cells.set(y * this.cols + x, { glyph, color })
  }

  text(x, y, value, color) {
    for (const [offset, glyph] of Array.from(value).entries()) {
      this.set(x + offset, y, glyph, color)
    }
  }

  hline(left, right, y, glyph, color) {
    for (let x = left; x <= right; x++) this.set(x, y, glyph, color)
  }

  vline(x, top, bottom, glyph, color) {
    for (let y = top; y <= bottom; y++) this.set(x, y, glyph, color)
  }

  frame() {
    return this.cells
  }
}

export const palette = (colors) => colors
export const clamp = (value) => Math.max(0, Math.min(1, value))

export function gradient(colors, count) {
  const channels = colors.map((hex) => hex.slice(1).match(/.{2}/g).map((part) => Number.parseInt(part, 16)))
  return Array.from({ length: count }, (_, index) => {
    const position = (index / Math.max(1, count - 1)) * (channels.length - 1)
    const start = Math.min(Math.floor(position), channels.length - 2)
    const blend = position - start
    const rgb = channels[start].map((value, i) => Math.round(value + (channels[start + 1][i] - value) * blend))
    return `rgb(${rgb.join(',')})`
  })
}

export function rng(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
  }
}

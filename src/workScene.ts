import { Grid, rng } from './lib/kit.js'
import { starAppearance } from './lib/starTwinkle'

const cellWidth = 10
const cellHeight = 16
const compositionColumns = 104
export const workSceneWidth = compositionColumns * cellWidth
export const workSceneHeight = 36 * cellHeight

const sky = '#02030a'
const asphalt = '#10131e'
const red = '#c74352'
const redShade = '#862c42'
const blue = '#354c77'
const blueShade = '#222d49'
const ivory = '#ead9ba'
const chrome = '#8795a9'
const glass = '#131d30'
const amber = '#ffc378'
const redLight = ['#7b354b', '#bc465c', '#ff6473', '#ff9ca5']
const blueLight = ['#354b71', '#587fb5', '#85baff', '#bbdbff']

export function drawWorkScene(context: CanvasRenderingContext2D, width: number, height: number, seconds: number | null = null) {
  const columns = Math.ceil(width / cellWidth)
  const rows = Math.ceil(height / cellHeight)
  const grid = new Grid(columns, rows)
  const left = Math.floor((columns - compositionColumns) / 2)
  const road = rows - 10
  const random = rng(41)

  const fill = (x: number, y: number, w: number, h: number, glyph: string, color: string) => {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) grid.set(col, row, glyph, color)
    }
  }

  const wheel = (x: number, y: number) => {
    fill(x - 1, y - 1, 3, 1, '▄', '#59657a')
    fill(x - 2, y, 5, 2, '█', '#455169')
    fill(x - 1, y, 3, 1, '▄', '#a1b0c7')
    fill(x - 1, y + 1, 3, 1, '▀', '#7687a1')
    fill(x - 1, y + 2, 3, 1, '▀', '#455169')
    grid.set(x, y, '▄', '#d8e0ec')
  }

  const lightColor = (colors: string[], phase: number) => {
    if (seconds === null) return colors[2]
    const pulse = (1 + Math.sin(seconds * Math.PI + phase)) / 2
    return colors[Math.round(pulse * (colors.length - 1))]
  }

  // Seeded positions keep the stars in place as their brightness changes.
  const starCount = Math.floor(columns * road / 48)
  for (let i = 0; i < starCount; i++) {
    const x = Math.floor(random() * columns)
    const y = Math.floor(random() * (road - 4))
    const brightness = random()
    const glyph = brightness > 0.94 ? '✦' : brightness > 0.72 ? '•' : '·'
    const color = glyph === '✦' ? '#c8d4ff' : glyph === '•' ? '#929fc5' : '#555f84'
    const star = starAppearance(glyph, color, i * 2.4, seconds)
    grid.set(x, y, star.glyph, star.color)
  }

  // A low skyline behind the vehicles leaves the upper sky open.
  for (let x = 0; x < columns;) {
    const w = 5 + Math.floor(random() * 10)
    const h = 2 + Math.floor(random() * 6)
    const roof = road - h
    const color = random() < 0.5 ? '#0b0e1b' : '#0d1120'
    fill(x, roof, w, h, '█', color)
    fill(x + 1, roof - 1, w - 2, 1, '▄', color)
    for (let col = x + 2; col < x + w - 1; col += 3) {
      for (let row = roof + 1; row < road; row += 2) {
        if (random() > 0.68) grid.set(col, row, '▪', '#333247')
      }
    }
    x += w + 1 + Math.floor(random() * 4)
  }

  fill(0, road, columns, 1, '▀', '#34394c')
  for (let y = road + 1; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      if (random() > 0.7) grid.set(x, y, '░', '#242638')
    }
  }
  for (let x = 1; x < columns; x += 13) fill(x, road + 7, 6, 1, '─', '#777064')

  // Fire engine, with a roof ladder, equipment shutters and a red light bar.
  const fireX = left + 7
  const fireY = road + 2
  fill(fireX, fireY + 1, 48, 1, '░', '#36212e')
  fill(fireX + 1, fireY - 9, 31, 8, '▓', red)
  fill(fireX + 28, fireY - 10, 12, 9, '█', red)
  fill(fireX + 40, fireY - 6, 5, 5, '█', redShade)
  fill(fireX + 41, fireY - 6, 4, 1, '▀', '#db6870')
  fill(fireX + 2, fireY - 9, 26, 1, '▀', '#f3a293')
  fill(fireX + 6, fireY - 11, 22, 1, '═', chrome)
  for (let x = fireX + 7; x < fireX + 28; x += 3) grid.set(x, fireY - 11, '╪', ivory)
  for (const x of [fireX + 7, fireX + 25]) grid.set(x, fireY - 10, '│', chrome)
  fill(fireX + 32, fireY - 11, 4, 1, '▄', lightColor(redLight, Math.PI / 3))
  fill(fireX + 30, fireY - 9, 9, 3, '█', glass)
  fill(fireX + 31, fireY - 9, 7, 1, '▀', '#586c88')
  fill(fireX + 34, fireY - 8, 1, 2, '│', chrome)
  grid.set(fireX + 39, fireY - 7, '╲', '#53677e')

  for (const x of [fireX + 4, fireX + 12, fireX + 20]) {
    fill(x, fireY - 7, 6, 4, '▒', redShade)
    fill(x + 1, fireY - 6, 4, 1, '─', chrome)
    fill(x + 1, fireY - 4, 4, 1, '─', chrome)
  }
  grid.text(fireX + 31, fireY - 5, 'FIRE', ivory)
  fill(fireX + 1, fireY - 3, 43, 1, '▄', ivory)
  fill(fireX + 1, fireY - 2, 44, 1, '▄', redShade)
  fill(fireX, fireY - 1, 46, 1, '▄', chrome)
  grid.set(fireX + 1, fireY - 4, '▪', '#ff6874')
  grid.set(fireX + 44, fireY - 4, '≡', chrome)
  grid.set(fireX + 44, fireY - 3, '█', amber)
  grid.set(fireX + 46, fireY - 2, '·', '#795b45')
  wheel(fireX + 9, fireY)
  wheel(fireX + 18, fireY)
  wheel(fireX + 37, fireY)

  // Police cruiser, with a pale door panel and a two-tone light bar.
  const carX = left + 59
  const carY = road + 4
  fill(carX, carY + 1, 39, 1, '░', '#29314a')
  fill(carX + 1, carY - 4, 39, 3, '▓', blue)
  fill(carX + 3, carY - 5, 7, 1, '▄', '#6d84ad')
  fill(carX + 27, carY - 5, 11, 1, '▄', '#6d84ad')
  fill(carX + 11, carY - 6, 15, 2, '█', glass)
  fill(carX + 13, carY - 7, 11, 1, '▄', chrome)
  grid.set(carX + 10, carY - 5, '╱', chrome)
  grid.set(carX + 26, carY - 5, '╲', chrome)
  fill(carX + 12, carY - 6, 13, 1, '▀', '#47607f')
  fill(carX + 18, carY - 6, 1, 2, '│', '#788ba8')
  fill(carX + 16, carY - 8, 3, 1, '▄', lightColor(redLight, 0))
  fill(carX + 19, carY - 8, 3, 1, '▄', lightColor(blueLight, Math.PI))
  fill(carX + 10, carY - 4, 18, 3, '█', ivory)
  grid.text(carX + 15, carY - 3, 'POLICE', '#c8d4ff')
  fill(carX + 1, carY - 1, 39, 1, '▄', blueShade)
  grid.set(carX + 1, carY - 3, '▪', '#ff6874')
  grid.set(carX + 39, carY - 3, '█', amber)
  fill(carX + 40, carY - 2, 4, 1, '░', '#4e3d34')
  wheel(carX + 8, carY)
  wheel(carX + 30, carY)

  context.fillStyle = sky
  context.fillRect(0, 0, width, height)
  context.fillStyle = asphalt
  context.fillRect(0, road * cellHeight, width, height - road * cellHeight)
  context.font = `${cellHeight}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`
  context.textBaseline = 'top'
  for (const [index, { glyph, color }] of grid.frame()) {
    context.fillStyle = color
    context.fillText(glyph, (index % columns) * cellWidth, Math.floor(index / columns) * cellHeight)
  }
}

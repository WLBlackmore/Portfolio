import { Grid, rng } from './lib/kit.js'
import { workStarAppearance } from './lib/starTwinkle'

const cellWidth = 10
const cellHeight = 16
const compositionColumns = 104
export const workSceneWidth = compositionColumns * cellWidth
export const workSceneHeight = 36 * cellHeight
// Ten rows of road plus the nine rows up to the ladder, with a row of clearance.
export const vehicleSceneHeight = 20 * cellHeight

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
const streaks = [[-2, 0, 4], [3, 0, 1], [-4, 4, 2], [-1, 4, 3], [-3, 9, 3], [1, 9, 1], [-1, 15, 2]]

export function drawWorkScene(
  context: CanvasRenderingContext2D, width: number, height: number, seconds: number | null = null,
  behindText?: (x: number, y: number) => boolean,
) {
  const columns = Math.ceil(width / cellWidth)
  const rows = Math.ceil(height / cellHeight)
  const grid = new Grid(columns, rows)
  const left = Math.floor((columns - compositionColumns) / 2)
  const road = rows - 10
  const lamp = left + 56
  const lantern = road - 11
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

  // Each beacon and its reflection share one brightness level.
  const pulse = (phase: number) => seconds === null ? 2 : Math.round(1.5 * (1 + Math.sin(seconds * Math.PI + phase)))
  const engineRed = pulse(Math.PI / 3)
  const cruiserRed = pulse(0)
  const cruiserBlue = pulse(Math.PI)

  // Seeded positions keep the stars in place as their brightness changes.
  const starCount = Math.floor(columns * road / 48)
  for (let i = 0; i < starCount; i++) {
    const x = Math.floor(random() * columns)
    const y = Math.floor(random() * (road - 4))
    const star = workStarAppearance(random(), i, seconds)
    if (Math.abs(x - lamp) <= 4 && Math.abs(y - lantern) <= 3) continue
    if (behindText?.((x + 0.5) * cellWidth, (y + 0.5) * cellHeight)) continue
    grid.set(x, y, star.glyph, star.color)
  }

  // A separate seed keeps the skyline independent of the number of stars.
  const city = rng(47)
  for (let x = 0; x < columns;) {
    const w = 6 + Math.floor(city() * 7)
    const h = 4 + Math.floor(city() * (x < left + 51 ? 5 : 7))
    const roof = road - h
    const color = city() < 0.5 ? '#0e1325' : '#15192c'
    fill(x, roof, w, h, '█', color)
    if (city() > 0.4) fill(x + 1, roof - 1, w - 3, 1, '▄', color)
    for (let col = x + 1; col < x + w - 1; col += 2) {
      for (let row = roof + 1; row < road; row += 2) {
        const light = city()
        if (light > 0.84) grid.set(col, row, '▪', light > 0.95 ? '#d19860' : '#906347')
        else if (light > 0.52) grid.set(col, row, '▪', '#3c435f')
      }
    }
    x += w + 1
  }

  fill(0, road, columns, 1, '▀', '#34394c')
  for (let y = road + 1; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      if (random() > 0.7) grid.set(x, y, '░', '#242638')
    }
  }
  for (let x = 1; x < columns; x += 13) fill(x, road + 7, 6, 1, '─', '#777064')

  // Cast-iron streetlamp in the gap between the vehicles.
  fill(lamp - 1, lantern - 1, 3, 1, '▄', '#685647')
  grid.set(lamp, lantern - 1, '█', '#9a7954')
  fill(lamp - 1, lantern, 3, 1, '▓', '#f0a454')
  grid.set(lamp, lantern, '█', '#fff6c0')
  fill(lamp - 1, lantern + 1, 3, 1, '▀', '#725c48')
  fill(lamp, lantern + 2, 1, road - lantern - 2, '│', '#777485')
  grid.set(lamp, lantern + 1, '┬', '#c39a66')
  grid.set(lamp, road, '╨', '#8f806f')
  fill(lamp - 1, road + 1, 3, 1, '▀', '#484354')

  const headlight = (x: number, y: number, length: number) => {
    grid.set(x, y, '█', '#ffdb92')
    for (let i = 1; i <= length; i++) {
      grid.set(x + i, y, i < 3 ? '▒' : '░', i < 3 ? '#ab7543' : '#664d38')
      if (i >= 3) grid.set(x + i, y + 1, '░', '#705338')
    }
  }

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
  fill(fireX + 32, fireY - 11, 4, 1, '▄', redLight[engineRed])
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
  headlight(fireX + 44, fireY - 3, 4)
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
  fill(carX + 16, carY - 8, 3, 1, '▄', redLight[cruiserRed])
  fill(carX + 19, carY - 8, 3, 1, '▄', blueLight[cruiserBlue])
  fill(carX + 10, carY - 4, 18, 3, '█', ivory)
  grid.text(carX + 15, carY - 3, 'POLICE', '#c8d4ff')
  fill(carX + 1, carY - 1, 39, 1, '▄', blueShade)
  grid.set(carX + 1, carY - 3, '▪', '#ff6874')
  headlight(carX + 39, carY - 3, 5)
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

  // Layer translucent blocks over the lamp and its pool of light.
  context.fillStyle = amber
  for (let i = 0; i < 3; i++) {
    context.globalAlpha = 0.034
    context.fillRect((lamp - 2 - i) * cellWidth, (lantern - 0.5 - i * 0.5) * cellHeight,
      (5 + i * 2) * cellWidth, (2 + i) * cellHeight)
    context.fillRect((lamp - 1 - i) * cellWidth, (lantern - 1 - i * 0.5) * cellHeight,
      (3 + i * 2) * cellWidth, (3 + i) * cellHeight)
    context.globalAlpha = 0.075
    context.fillRect((lamp - 3 - i) * cellWidth, (road + 2 + i * 0.5) * cellHeight,
      (7 + i * 2) * cellWidth, cellHeight)
  }

  // Short, broken highlights on the asphalt, below the wheels.
  const reflection = (x: number, y: number, color: string, level: number) => {
    context.fillStyle = color
    for (const [dx, dy, length] of streaks) {
      context.globalAlpha = (0.1 + level * 0.13) * (1 - dy / 24)
      context.fillRect((x + dx) * cellWidth, y * cellHeight + dy, length * cellWidth, 2)
    }
  }
  reflection(fireX + 34, road + 5, redLight[2], engineRed)
  reflection(carX + 16, road + 6, redLight[2], cruiserRed)
  reflection(carX + 22, road + 6, blueLight[2], cruiserBlue)
  context.globalAlpha = 1
}

import { rng } from './lib/kit.js'
import { workStarAppearance } from './lib/starTwinkle'

const ink = '#02030a'
const brass = '#d29961'
const cream = '#fff2bb'
const slate = '#232338'
const brick = '#84444b'

// Use the existing animation clock so resizing doesn't restart the lights.
function roomLight(initiallyLit: boolean, firstDelay: number) {
  let lit = initiallyLit
  let nextChange: number | undefined
  return (seconds: number | null) => {
    if (seconds === null) return initiallyLit
    nextChange ??= seconds + firstDelay + Math.random() * 2
    if (seconds >= nextChange) {
      lit = !lit
      nextChange = seconds + 7 + Math.random() * 7
    }
    return lit
  }
}

export function createHotelMapScene() {
  const upperLeft = roomLight(true, 5)
  const upperMiddle = roomLight(false, 2)
  const lowerRight = roomLight(false, 8)

  return (
    context: CanvasRenderingContext2D, width: number, height: number, seconds: number | null,
    behindText?: (x: number, y: number) => boolean,
  ) => drawHotelMapScene(context, width, height, seconds, behindText, {
    upperLeft: upperLeft(seconds),
    upperMiddle: upperMiddle(seconds),
    lowerRight: lowerRight(seconds),
  })
}

function drawHotelMapScene(
  context: CanvasRenderingContext2D, width: number, height: number, seconds: number | null,
  behindText: ((x: number, y: number) => boolean) | undefined,
  lights: { upperLeft: boolean; upperMiddle: boolean; lowerRight: boolean },
) {
  // Draw in blocks, with (0, 0) at the foot of the front steps. Crop the
  // outer terraces on portrait screens while keeping both street props visible.
  const unit = Math.min(width / 118, height / 116)
  const edge = Math.ceil(width / unit / 2)
  const ground = Math.round(height / unit * 0.84)
  const bottom = Math.ceil(height / unit) - ground

  context.save()
  context.fillStyle = ink
  context.fillRect(0, 0, width, height)
  context.translate(width / 2, ground * unit)
  context.scale(unit, unit)
  context.textBaseline = 'top'
  context.textAlign = 'center'
  context.font = '3.2px "SFMono-Regular", Consolas, "Liberation Mono", monospace'

  const block = (x: number, y: number, w: number, h: number, color: string) => {
    context.fillStyle = color
    context.fillRect(x, y, w, h)
  }

  const text = (x: number, y: number, value: string, color: string) => {
    context.fillStyle = color
    context.fillText(value, x, y)
  }

  // Separate seeds keep the architecture fixed when more sky or street is revealed.
  const stars = rng(73)
  for (let i = 0; i < edge * ground / 140; i++) {
    const x = Math.floor(stars() * edge * 2) - edge
    const y = -Math.ceil(stars() * ground)
    const star = workStarAppearance(stars(), i, seconds)
    if (!behindText?.(width / 2 + x * unit, (ground + y + 1.6) * unit)) {
      text(x, y, star.glyph, star.color)
    }
  }

  // Quiet terraced houses on either side of the brighter hotel.
  for (const side of [-1, 1]) {
    const house = rng(side === -1 ? 534 : 73)
    for (let offset = 31; offset < edge; offset += 32) {
      const x = side === 1 ? offset : -offset - 32
      const roof = -34 - Math.floor(house() * 12)
      const wall = offset === 31 ? '#242338' : '#16182b'
      block(x, roof, 32, -roof, wall)
      block(x + 3, roof - 5, 26, 5, '#15182a')
      block(x + 7, roof - 9, 4, 6, wall)
      block(x + 23, roof - 8, 3, 5, wall)
      block(x, roof, 32, 1, '#444059')
      block(x, roof + 1, 2, -roof, '#101222')
      for (let y = -10; y > roof + 1; y -= 11) {
        for (let col = x + 5; col < x + 30; col += 10) {
          const pane = house() > 0.81 ? '#80543f' : '#313450'
          block(col - 1, y, 7, 8, '#0d0f20')
          block(col, y + 1, 5, 6, pane)
          block(col + 2, y + 1, 1, 6, wall)
          block(col, y + 3, 5, 1, wall)
          block(col - 1, y + 8, 7, 1, '#37364b')
        }
      }
    }
  }

  // Mansard roof, chimney pots and dormers.
  for (const x of [-26, 20]) {
    block(x, -66, 6, 12, '#623644')
    block(x - 1, -66, 8, 1, '#ac7061')
    for (const pot of [x, x + 4]) block(pot, -69, 2, 3, '#97534d')
  }
  for (let step = 0; step < 5; step++) {
    block(-26 - step, -62 + step * 2, 52 + step * 2, 2, step % 2 ? '#292940' : slate)
  }
  block(-26, -63, 52, 1, '#606078')
  const bays = [-20, 0, 20]
  for (const x of bays) {
    block(x - 4, -60, 8, 8, '#151625')
    block(x - 5, -60, 10, 1, '#817178')
    block(x - 3, -61, 6, 1, '#817178')
    const pane = x === 0 ? '#ffbd6b' : '#44485e'
    block(x - 3, -58, 2.5, 5, pane)
    block(x + 0.5, -58, 2.5, 5, pane)
  }

  // Staggered brickwork and pale stone trim.
  const random = rng(17)
  block(-31, -52, 62, 52, brick)
  for (let y = -49; y < -22; y += 2) {
    for (let x = -30 + (y % 4 === -1 ? 2 : 0); x < 28; x += 4) {
      if (random() > 0.45) text(x + 1, y, '░', '#bd6b5d')
      else block(x, y, 3, 1, '#753948')
    }
  }
  block(-33, -52, 66, 2, '#e3bb91')
  block(-32, -50, 64, 1, '#51303e')
  for (let x = -30; x <= 30; x += 3) block(x - 1, -50, 2, 1, '#ac7866')
  for (const x of [-31, 28]) {
    for (let y = -48; y < -22; y += 2) block(x, y, 3, 1.5, '#b87764')
  }

  const sashWindow = (x: number, y: number, lit: boolean) => {
    block(x - 5, y, 10, 10, '#462534')
    block(x - 4, y, 8, 9, '#141525')
    block(x - 5, y - 1, 10, 1, '#ce9779')
    block(x - 1, y - 2, 2, 2, '#f3ce98')
    for (const left of [x - 3.5, x + 0.5]) {
      block(left, y + 0.5, 3, 3, lit ? '#ffcf82' : '#424461')
      block(left, y + 4, 3, 4.5, lit ? '#f19b54' : '#292c46')
      if (lit) text(left + 1.5, y + 5, '▒', '#ffda91')
    }
    block(x - 5, y + 9, 10, 1, '#d9aa85')
  }
  sashWindow(-20, -46, lights.upperLeft)
  sashWindow(0, -46, lights.upperMiddle)
  sashWindow(20, -46, true)
  sashWindow(-20, -33, true)
  sashWindow(0, -33, true)
  sashWindow(20, -33, lights.lowerRight)

  // Shopfront, brass-lettered sign and striped burgundy canopy.
  block(-31, -22, 62, 22, '#342331')
  block(-32, -22, 64, 1, brass)
  block(-31, -21, 62, 5, '#131320')
  block(-31, -16, 62, 1, brass)
  text(0, -20, 'H O T E L', cream)
  for (const side of [-1, 1]) {
    text(side * 12, -20, '✦', brass)
    block(side * 21 - 5, -19, 10, 0.5, '#926044')
    const x = side * 21
    block(x - 7, -14, 14, 13, '#171421')
    for (let col = x - 6; col < x + 6; col += 4) {
      block(col, -13, 3, 3, '#ffe098')
      block(col, -9, 3, 6, '#d78248')
      text(col + 1.5, -6, '▓', '#ffbb62')
    }
    block(x - 7, -2, 14, 1, brass)
    block(side * 29 - 1, -15, 2, 15, '#b2816c')
  }
  block(-8, -13, 16, 12, '#140f19')
  for (const x of [-6, 0.5]) {
    block(x, -12, 5.5, 10, brass)
    block(x + 0.5, -11, 4.5, 7, '#ffdb85')
    block(x + 0.5, -4, 4.5, 2, '#693540')
  }
  for (const x of [-2, 1]) block(x, -8, 1, 3, '#6d3833')
  for (let i = -3; i <= 3; i++) {
    block(i * 3 - 1.5, -15, 3, 3, i % 2 ? '#a73249' : '#d35654')
    block(i * 3 - 1.5, -12, 3, 1, i % 2 ? '#771f39' : '#a73249')
  }
  block(-10.5, -11, 21, 0.5, brass)
  block(-8, -2, 16, 1, '#f9ce88')
  block(-10, -1, 20, 1, '#af7760')

  // Pavement and broken streaks of light on the wet road.
  block(-edge, 0, edge * 2, bottom, '#0e1120')
  block(-edge, 0, edge * 2, 4, '#383448')
  block(-edge, 4, edge * 2, 1, '#605664')
  for (let y = 5; y < bottom; y += 2) {
    for (let x = -edge; x < edge; x += 4) {
      if (random() > 0.68) text(x, y, '░', '#2e314b')
    }
  }
  // Overlapping rhythms give the lantern occasional short dips in brightness.
  const flicker = seconds === null ? 0
    : Math.max(0, Math.sin(seconds * 8) + Math.sin(seconds * 13.7) - 0.8) * 0.15
  const reflection = (x: number, spread: number, color: string, brightness = 1) => {
    for (let y = 1; y < bottom; y++) {
      context.globalAlpha = brightness * (1 - y / bottom) * (0.25 + random() * 0.65)
      const length = spread * (0.4 + random())
      block(x + (random() - 0.5) * spread - length / 2, y, length, 0.5, color)
    }
    context.globalAlpha = 1
  }
  reflection(0, 17, '#ffac56')
  for (const x of [-21, 21]) reflection(x, 10, '#d18255')
  reflection(-45, 7, '#ffcf7a', 1 - flicker)
  reflection(45, 10, '#ca3e4e')

  // A single cast-iron lantern and a London telephone box.
  block(-46, -21, 2, 23, '#090a13')
  block(-45, -21, 0.5, 23, '#917054')
  block(-48, 1, 6, 2, '#090a13')
  block(-49, -29, 8, 9, '#090a13')
  block(-48, -28, 6, 6, '#ffb55f')
  block(-47, -28, 4, 5, cream)
  context.globalAlpha = flicker
  block(-48, -28, 6, 6, '#090a13')
  context.globalAlpha = 1
  block(-50, -30, 10, 1, brass)
  block(-48, -32, 6, 2, '#10111e')
  block(-46, -34, 2, 2, brass)
  block(38, -19, 14, 22, '#962438')
  block(39, -20, 12, 1, '#e74b4e')
  block(41, -21, 8, 1, '#e74b4e')
  block(38, -19, 12, 21, '#cf3744')
  block(39, -18, 10, 2, '#ffe0a1')
  for (let y = -15; y < 0; y += 3) {
    for (let x = 40; x < 49; x += 3) block(x, y, 2, 2, '#311e33')
  }
  block(38, 2, 14, 1, '#12101b')
  context.restore()
}

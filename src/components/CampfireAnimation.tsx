import { useEffect, useRef } from 'react'
import './CampfireAnimation.css'
import { navigationItems } from '../siteNavigation'

const COLS = 100
const ROWS = 36
const SKY_HEIGHT = 24

type Cell = { char: string; color: string }

const clamp = (value: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, value))

const lerp = (a: number, b: number, amount: number) => a + (b - a) * amount
const smooth = (value: number) => value * value * (3 - 2 * value)

function hash(x: number, y: number, seed = 0) {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return value - Math.floor(value)
}

function noise2(x: number, y: number, seed = 0) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const tx = smooth(x - x0)
  const ty = smooth(y - y0)
  const top = lerp(hash(x0, y0, seed), hash(x0 + 1, y0, seed), tx)
  const bottom = lerp(
    hash(x0, y0 + 1, seed),
    hash(x0 + 1, y0 + 1, seed),
    tx,
  )
  return lerp(top, bottom, ty)
}

function fbm(x: number, y: number, octaves: number, seed: number) {
  let value = 0
  let amplitude = 0.5
  let frequency = 1
  let total = 0

  for (let octave = 0; octave < octaves; octave += 1) {
    value += noise2(x * frequency, y * frequency, seed + octave * 13) * amplitude
    total += amplitude
    amplitude *= 0.5
    frequency *= 2
  }

  return value / total
}

function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function hexToRgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function gradient(colors: string[], steps: number) {
  const result: string[] = []

  for (let step = 0; step < steps; step += 1) {
    const position = (step / Math.max(1, steps - 1)) * (colors.length - 1)
    const section = Math.min(Math.floor(position), colors.length - 2)
    const amount = position - section
    const from = hexToRgb(colors[section])
    const to = hexToRgb(colors[section + 1])
    const channels = from.map((channel, index) =>
      Math.round(lerp(channel, to[index], amount)),
    )
    result.push(`rgb(${channels.join(',')})`)
  }

  return result
}

const sky = gradient(['#02030a', '#070b1e', '#101a36', '#1c2a4e'], 6)
const milkyWay = gradient(
  ['#1a1a40', '#3a2e6a', '#6a5a9a', '#a898c8', '#e8e0f8'],
  6,
)
const starsPalette = ['#6a78a0', '#c8d4ff', '#ffffff', '#ffe8c0']
const treesPalette = ['#020306', '#060a10']
const fire = gradient(
  ['#5a0a04', '#b02a08', '#ec5a10', '#ff9a2a', '#ffd25a', '#fff6c0'],
  10,
)
const logs = ['#2a1608', '#5a3418', '#8a5428']
const ground = gradient(['#06060a', '#1a120e', '#3a2414', '#6a3e1c', '#a0602a'], 8)
const tent = gradient(['#0c0c14', '#2a1e1a', '#6a3a22', '#b0602e'], 5)

function createScene() {
  const seededRandom = random(17)
  const stars = Array.from({ length: 140 }, () => [
    Math.floor(seededRandom() * COLS),
    Math.floor(seededRandom() * SKY_HEIGHT),
    seededRandom(),
    seededRandom() * Math.PI * 2,
  ])
  const treeLine = Array.from({ length: COLS }, (_, x) => {
    const pine = Math.abs(((x * 0.37) % 1) - 0.5) * 2
    return SKY_HEIGHT - 1 - Math.round((1 - pine) * (3 + fbm(x * 0.1, 0, 2, 5) * 6))
  })
  const sparks = Array.from({ length: 36 }, () => [
    seededRandom() * Math.PI * 2,
    1 + seededRandom() * 2,
    seededRandom() * 3,
    seededRandom(),
  ])

  return { stars, treeLine, sparks }
}

const scene = createScene()

function renderFrame(context: CanvasRenderingContext2D, elapsed: number, width: number, height: number) {
  const cells: Cell[] = Array.from({ length: COLS * ROWS }, () => ({
    char: ' ',
    color: sky[0],
  }))
  const set = (x: number, y: number, char: string, color: string) => {
    const column = Math.round(x)
    const row = Math.round(y)
    if (column >= 0 && column < COLS && row >= 0 && row < ROWS) {
      cells[row * COLS + column] = { char, color }
    }
  }
  const get = (x: number, y: number) => cells[y * COLS + x]?.char
  const text = (x: number, y: number, value: string, color: string) => {
    Array.from(value).forEach((character, index) => set(x + index, y, character, color))
  }
  const line = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    char: string,
    color: string,
  ) => {
    const distance = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    for (let step = 0; step <= distance; step += 1) {
      const amount = distance === 0 ? 0 : step / distance
      set(lerp(x0, x1, amount), lerp(y0, y1, amount), char, color)
    }
  }

  const flameX = 58
  const flameY = 30
  const flicker = 0.85 + 0.15 * Math.sin(elapsed * 13) * Math.sin(elapsed * 7.3)

  for (let y = 0; y < SKY_HEIGHT; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const bandDistance = (y - (x * 0.32 - 4)) / 6
      const cloud = fbm(x * 0.08 + elapsed * 0.01, y * 0.2, 4, 3)
      const dust = Math.exp(-bandDistance * bandDistance) * (0.4 + cloud)
      const dark = fbm(x * 0.15, y * 0.4, 3, 9) > 0.62 && Math.abs(bandDistance) < 0.6

      if (dust > 0.4 && !dark) {
        const index = clamp(Math.floor((dust - 0.3) * 5), 0, milkyWay.length - 1)
        set(x, y, dust > 1 ? '▓' : dust > 0.7 ? '▒' : '░', milkyWay[index])
      } else {
        const index = clamp(Math.floor((y / SKY_HEIGHT) * 4 + cloud), 0, sky.length - 1)
        set(x, y, cloud > 0.6 ? '░' : ' ', sky[index])
      }

      if (get(x, y) === ' ') set(x, y, '░', sky[0])
    }
  }

  for (const [starX, starY, brightness, phase] of scene.stars) {
    const twinkle = 0.5 + 0.5 * Math.sin(elapsed * 2.2 + phase)
    const value = brightness * 0.6 + twinkle * 0.4
    if (value > 0.35) {
      const paletteIndex = clamp(
        (value > 0.85 ? 2 : value > 0.6 ? 1 : 0) + (brightness > 0.97 ? 1 : 0),
        0,
        starsPalette.length - 1,
      )
      set(starX, starY, value > 0.85 ? '*' : value > 0.6 ? '•' : '·', starsPalette[paletteIndex])
    }
  }

  for (let x = 0; x < COLS; x += 1) {
    for (let y = scene.treeLine[x]; y < SKY_HEIGHT + 1; y += 1) {
      set(x, y, '█', treesPalette[y > SKY_HEIGHT - 2 ? 1 : 0])
    }
  }

  for (let y = SKY_HEIGHT; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const distance = Math.hypot((x - flameX) / 2.2, (y - flameY) * 1.1)
      const texture = fbm(x * 0.2, y * 0.6, 2, 4)
      const value = clamp(
        Math.exp(-distance / 14) * flicker * 1.15 +
          (texture - 0.5) * 0.25 +
          (y - SKY_HEIGHT) * 0.01,
      )
      const index = clamp(Math.floor(value * 8), 0, ground.length - 1)
      set(x, y, value > 0.6 ? '▓' : value > 0.3 ? '▒' : '░', ground[index])
    }
  }

  const tentX = 24
  const tentBase = 32
  const tentHeight = 13
  for (let y = tentBase - tentHeight; y <= tentBase; y += 1) {
    const halfWidth = (y - (tentBase - tentHeight)) * 1.5
    for (let x = Math.round(tentX - halfWidth); x <= Math.round(tentX + halfWidth); x += 1) {
      const side = (x - tentX) / Math.max(1, halfWidth)
      const value = clamp(0.25 + side * 0.4 * flicker + (y - (tentBase - tentHeight)) * 0.02)
      const door = Math.abs(x - tentX) < (y - (tentBase - tentHeight)) * 0.45 && y > tentBase - 7
      const index = door ? 0 : clamp(Math.floor(value * 5), 0, tent.length - 1)
      set(x, y, door ? '▒' : side > 0.9 ? '\\' : side < -0.9 ? '/' : '█', tent[index])
    }
  }
  set(tentX, tentBase - tentHeight - 1, '│', tent[1])
  line(tentX + 18, tentBase + 1, tentX + 1, tentBase - tentHeight, '·', tent[2])

  text(flameX - 6, flameY + 1, '▄██▀▀▄▄  ▄▄▀▀██▄', logs[1])
  text(flameX - 7, flameY + 2, '●▀▀●▀▀●▀▀●▀▀●▀▀●', ground[3])

  for (let y = flameY - 14; y <= flameY + 1; y += 1) {
    for (let x = flameX - 9; x <= flameX + 9; x += 1) {
      const heightFactor = (flameY + 1 - y) / 15
      const flameWidth = (1 - heightFactor) * 8 * (0.7 + 0.3 * heightFactor) + 0.5
      const turbulence =
        noise2(x * 0.5, y * 0.45 + elapsed * 6, 3) * 0.6 +
        noise2(x * 1.1, y * 0.9 + elapsed * 9, 8) * 0.4
      const edge =
        1 -
        Math.abs(x - flameX - Math.sin(elapsed * 3 + y * 0.4) * heightFactor * 1.5) /
          flameWidth
      const value = edge * 1.2 - heightFactor * 0.6 + (turbulence - 0.5) * 0.9

      if (value > 0.05) {
        const index = clamp(Math.floor(value * 10 * flicker), 0, fire.length - 1)
        set(x, y, value > 0.7 ? '█' : value > 0.4 ? '▓' : value > 0.2 ? '▒' : '░', fire[index])
      }
    }
  }

  for (const [phase, speed, offset, sway] of scene.sparks) {
    const life = (elapsed * 0.35 * speed + offset) % 1
    const x = flameX + Math.sin(phase + elapsed * 1.5) * (1 + life * 6) + (sway - 0.5) * life * 14
    const y = flameY - 6 - life * 24
    if (Math.sin(elapsed * 20 + phase * 7) > -0.3) {
      const index = clamp(9 - Math.floor(life * 8), 3, fire.length - 1)
      set(x, y, life < 0.3 ? '*' : life < 0.7 ? '•' : '·', fire[index])
    }
  }

  const cellWidth = width / COLS
  const cellHeight = height / ROWS

  context.clearRect(0, 0, width, height)
  context.fillStyle = '#02030a'
  context.fillRect(0, 0, width, height)
  context.font = `${cellHeight * 0.88}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`
  context.textBaseline = 'top'
  context.textAlign = 'left'

  cells.forEach((cell, index) => {
    context.fillStyle = cell.color
    context.fillText(cell.char, (index % COLS) * cellWidth, Math.floor(index / COLS) * cellHeight)
  })

}

function CampfireAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animationFrame = 0
    let previousFrame = 0

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const bounds = canvas.getBoundingClientRect()
      canvas.width = Math.round(bounds.width * pixelRatio)
      canvas.height = Math.round(bounds.height * pixelRatio)
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      renderFrame(context, performance.now() / 1000, bounds.width, bounds.height)
    }

    const animate = (time: number) => {
      if (time - previousFrame >= 1000 / 24) {
        const bounds = canvas.getBoundingClientRect()
        renderFrame(context, time / 1000, bounds.width, bounds.height)
        previousFrame = time
      }
      animationFrame = requestAnimationFrame(animate)
    }

    resize()
    if (!reducedMotion.matches) animationFrame = requestAnimationFrame(animate)
    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrame)
    }
  }, [])

  return (
    <main className="campfire-page">
      <h1 className="hero-intro">
        <span className="hero-intro__greeting">Hi, I'm </span>
        <span className="hero-intro__name">William Blackmore</span>
      </h1>

      <nav className="star-nav" aria-label="Explore the portfolio">
        <svg
          className="star-nav__lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="12" y1="24" x2="36" y2="55" />
          <line x1="36" y1="55" x2="65" y2="18" />
          <line x1="36" y1="55" x2="66" y2="80" />
          <line x1="65" y1="18" x2="90" y2="50" />
          <line x1="66" y1="80" x2="90" y2="50" />
        </svg>

        {navigationItems.map((item) => (
          <a
            className={`star-nav__item star-nav__item--${item.slug}`}
            href={item.path}
            key={item.path}
          >
            <span className="star-nav__star" aria-hidden="true">✦</span>
            <span className="star-nav__label">{item.label}</span>
          </a>
        ))}
      </nav>

      <canvas
        ref={canvasRef}
        className="campfire-canvas"
        role="img"
        aria-label="An animated ASCII campfire crackles beside a tent under a starry sky."
      />
    </main>
  )
}

export default CampfireAnimation

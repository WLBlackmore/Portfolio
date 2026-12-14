import { useEffect, useRef } from 'react'
import { starAppearance } from '../lib/starTwinkle'
import createCandlestickChart, { meta as candlestickMeta } from '../animations/candlestick-chart.js'
import createNeuralForwardPass, { meta as neuralMeta } from '../animations/neural-forward-pass.js'
import { educationContent } from '../educationContent'
import ConstellationNav from './ConstellationNav'
import GridAnimation from './GridAnimation'
import './EducationPage.css'

const landmarkColumns = 75
const cellWidth = 10
const cellHeight = 16
const sceneHeight = 32 * cellHeight
const ink = '#02030a'
const shadow = '#161521'
const stone = ['#3e3542', '#6d5b62', '#a08a83', '#d0b59a']
const trim = '#edd1aa'
const amber = '#e6a459'
const cobblestones = ['#353341', '#45414d', '#514955', '#625654']
// Vertical offsets for the four flag columns, from the loose end to the pole.
const flagPoses = [
  [0, 0, 0, 0],
  [-1, -1, -1, 0],
  [-1, -1, 0, 0],
]
const outerTreeShapes = [
  [0, 1, 1, 2, 1, 2, 3, 2, 3, 4],
  [0, 0, 1, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5],
  [0, 1, 1, 2, 1, 2, 3, 4],
]
const wingStarts = [-2, 56]
const upperWindowColumns = [18, 27, 36, 45, 54]
const lowerWindowColumns = [18, 54]
const windowId = (x: number, y: number) => `${x},${y}`
const animatedWindowIds = [
  ...upperWindowColumns.map((x) => windowId(x, 18)),
  ...lowerWindowColumns.map((x) => windowId(x, 24)),
  // The middle window of each wing is visible between the trees and the façade.
  ...wingStarts.map((left) => windowId(left + 9, 23)),
]

function drawLandmark(
  context: CanvasRenderingContext2D,
  sceneWidth: number,
  drawingHeight: number,
  litWindows: ReadonlySet<string>,
  flagPose: number,
  skyTime: number | null,
) {
  type Cell = { glyph: string; color: string }
  const cells = new Map<number, Cell>()
  const sideMargin = Math.max(0, Math.ceil((sceneWidth / cellWidth - landmarkColumns) / 2))
  const columns = landmarkColumns + sideMargin * 2
  const offsetX = (sceneWidth - columns * cellWidth) / 2

  const put = (x: number, y: number, glyph: string, color: string) => {
    const column = x + sideMargin
    if (column >= 0 && column < columns) cells.set(y * columns + column, { glyph, color })
  }

  const fill = (left: number, top: number, width: number, height: number, glyph: string, color: string) => {
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) put(x, y, glyph, color)
    }
  }

  const masonry = (left: number, top: number, width: number, height: number, lit: boolean) => {
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) {
        const joint = (x + (y % 2) * 2) % 5 === 0
        const light = lit && Math.abs(x - 37) < 16 ? 3 : 2
        put(x, y, joint ? '▒' : '▓', stone[joint ? light - 1 : light])
      }
    }
  }

  const drawWindow = (x: number, y: number, width: number, height: number) => {
    const lit = litWindows.has(windowId(x, y))
    fill(x, y, width, height, '█', shadow)
    fill(x + 1, y + 1, width - 2, height - 1, '▒', lit ? amber : '#535166')
    fill(x, y + height, width, 1, '▀', stone[3])
  }

  const evergreen = (x: number, base: number, branches: number[]) => {
    const top = base - branches.length
    const litSide = Math.sign(37 - x)

    fill(x, base - 2, 1, 3, '│', '#51404a')
    branches.forEach((halfWidth, row) => {
      fill(x - halfWidth, top + row, halfWidth * 2 + 1, 1, '█', '#181e2b')
      put(x + halfWidth * litSide, top + row, '▓', '#38434b')
      if (halfWidth > 1) put(x + litSide, top + row, '▒', '#303b43')
    })
  }

  // Give each strip of sky a star so wide screens stay evenly filled.
  const starCount = Math.ceil(columns / 4)
  const bandWidth = (columns - 2) / starCount
  let starSeed = 17
  const nextStarValue = () => {
    starSeed = (Math.imul(starSeed, 1664525) + 1013904223) >>> 0
    return starSeed / 0x100000000
  }

  const drawStar = (x: number, y: number, glyph: string, color: string, phase: number) => {
    const star = starAppearance(glyph, color, phase, skyTime)
    put(x, y, star.glyph, star.color)
  }

  for (let i = 0; i < starCount; i++) {
    const x = 1 - sideMargin + Math.floor((i + nextStarValue()) * bandWidth)
    const y = Math.floor(nextStarValue() * 16)
    if (x >= 33 && x <= 41) continue

    const phase = i * 2.4
    if (i % 8 === 1) drawStar(x, y, '✦', '#a898c8', phase)
    else if (i % 4 === 2) drawStar(x, y, '•', '#8594bc', phase)
    else drawStar(x, y, '·', '#68739c', phase)
  }
  drawStar(11, 8, '✦', '#a898c8', 0.8)
  drawStar(59, 6, '✦', '#c8d4ff', 3.5)
  for (const [fraction, y] of [[0.06, 3], [0.22, 14], [0.39, 1], [0.67, 12], [0.93, 5]]) {
    const column = Math.floor((columns - 1) * fraction)
    if (!cells.has(y * columns + column)) drawStar(column - sideMargin, y, '·', '#68739c', y)
  }

  // Low wings behind the taller central block.
  for (const left of wingStarts) {
    const width = 21
    masonry(left, 21, width, 8, false)
    fill(left - 1, 20, width + 2, 1, '▄', stone[1])
    fill(left - 1, 21, width + 2, 1, '▀', stone[3])
    for (const x of [left + 3, left + 9, left + 15]) drawWindow(x, 23, 3, 3)
    fill(left, 28, width, 1, '▄', stone[1])
  }

  masonry(14, 17, 47, 12, true)
  fill(13, 16, 49, 1, '▄', trim)
  fill(14, 17, 47, 1, '▀', stone[1])
  fill(14, 22, 47, 1, '▄', stone[1])
  fill(14, 28, 47, 1, '▄', stone[1])

  // The cupola sits behind the peak of the pediment.
  fill(32, 11, 11, 2, '█', stone[1])
  fill(33, 9, 9, 3, '▓', stone[2])
  fill(32, 9, 11, 1, '▀', trim)
  for (const x of [34, 37, 40]) fill(x, 9, 1, 2, '▓', '#b76557')
  fill(33, 8, 9, 1, '▄', stone[1])
  fill(34, 7, 7, 1, '▄', '#383347')
  fill(36, 6, 3, 1, '▄', '#514756')
  fill(37, 1, 1, 6, '│', stone[3])
  put(37, 1, '╷', trim)
  put(36, 2, '▓', '#b3454c')
  flagPoses[flagPose].forEach((offset, column) => {
    const x = 33 + column
    if (column > 0) put(x, 3 + offset, '▓', '#b3454c')
    put(x, 4 + offset, column === 0 ? '▄' : '▓', '#f3e3d1')
  })

  for (let y = 12; y <= 16; y++) {
    const halfWidth = (y - 12) * 3 + 1
    fill(37 - halfWidth, y, halfWidth * 2 + 1, 1, '▓', stone[2])
    fill(37 - halfWidth, y, 3, 1, '▄', trim)
    fill(37 + halfWidth - 2, y, 3, 1, '▄', trim)
  }
  fill(23, 16, 29, 1, '▀', trim)

  for (const x of upperWindowColumns) drawWindow(x, 18, 3, 3)
  for (const x of lowerWindowColumns) drawWindow(x, 24, 3, 3)

  // Portico, recessed doorway and steps.
  fill(25, 22, 25, 1, '▄', trim)
  fill(26, 23, 23, 1, '▀', stone[2])
  fill(27, 24, 21, 4, '▓', stone[1])
  for (const x of [27, 32, 41, 46]) fill(x, 24, 2, 4, '▓', stone[3])
  fill(35, 24, 5, 4, '█', shadow)
  fill(36, 25, 3, 3, '▓', amber)
  fill(37, 25, 1, 3, '│', '#69493a')
  fill(28, 28, 19, 1, '▄', stone[2])
  fill(25, 29, 25, 1, '▀', stone[1])
  fill(-sideMargin, 30, columns, 1, '░', '#292236')

  // Stagger the stones and widen the path from the steps into the foreground.
  const pathStart = 30
  const pathEnd = Math.ceil(drawingHeight / cellHeight) - 1
  for (let y = pathStart; y <= pathEnd; y++) {
    const course = y - pathStart
    const depth = course / Math.max(1, pathEnd - pathStart)
    const halfWidth = 9 + Math.round(depth * 18)
    const span = 3 + Math.floor(depth * 2)

    for (let x = 37 - halfWidth; x <= 37 + halfWidth; x++) {
      const distance = Math.abs(x - 37)
      const staggered = x + (course % 2) * 2
      const joint = staggered % span === 0
      const tone = (Math.floor(staggered / span) + course * 2) % 3
      const warm = course < 3 && distance < 5
      const glyph = joint || distance === halfWidth ? '░' : '▓'
      put(x, y, glyph, cobblestones[warm ? 3 : tone])
    }
  }

  // Continue the trees beyond the visible bounds so the edges crop naturally.
  for (let x = -14, tree = 0; x >= -sideMargin - 5; x -= 7, tree++) {
    evergreen(x, 29, outerTreeShapes[tree % outerTreeShapes.length])
    evergreen(landmarkColumns - 1 - x, 29, outerTreeShapes[(tree + 1) % outerTreeShapes.length])
  }

  // Foreground trees overlap the outer edges of the wings.
  evergreen(-7, 29, [0, 1, 1, 2, 1, 2, 3])
  evergreen(2, 30, [0, 1, 1, 2, 1, 2, 3, 2, 3, 4])
  evergreen(70, 30, [0, 0, 1, 2, 1, 2, 3, 2, 3, 4, 3])
  evergreen(81, 29, [0, 1, 1, 2, 1, 2, 2, 3])

  context.fillStyle = ink
  context.fillRect(0, 0, sceneWidth, drawingHeight)
  context.font = `${cellHeight}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`
  context.textBaseline = 'top'
  for (const [index, { glyph, color }] of cells) {
    context.fillStyle = color
    context.fillText(glyph, offsetX + (index % columns) * cellWidth, Math.floor(index / columns) * cellHeight)
  }
}

function EducationPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const frame = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !frame || !context) return

    const litWindows = new Set<string>()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let sceneSize: { width: number; height: number } | undefined
    let lightTimer: number | undefined
    let flagTimer: number | undefined
    let flagPose = 0
    let starFrame = 0
    let previousStarFrame = -Infinity

    const redraw = (time = performance.now()) => {
      if (!sceneSize) return
      const skyTime = reducedMotion.matches ? null : time / 1000
      drawLandmark(context, sceneSize.width, sceneSize.height, litWindows, flagPose, skyTime)
    }

    const animateStars = (time: number) => {
      if (time - previousStarFrame >= 1000 / 15) {
        redraw(time)
        previousStarFrame = time
      }
      starFrame = window.requestAnimationFrame(animateStars)
    }

    const scheduleLightChange = () => {
      if (reducedMotion.matches) return

      const delay = 2000 + Math.random() * 3000
      lightTimer = window.setTimeout(() => {
        const id = animatedWindowIds[Math.floor(Math.random() * animatedWindowIds.length)]
        if (litWindows.has(id)) litWindows.delete(id)
        else litWindows.add(id)
        redraw()
        scheduleLightChange()
      }, delay)
    }

    const scheduleFlagWave = () => {
      if (reducedMotion.matches) return

      const delay = flagPose === 0 ? 2500 + Math.random() * 2500 : 260
      flagTimer = window.setTimeout(() => {
        flagPose = (flagPose + 1) % flagPoses.length
        redraw()
        scheduleFlagWave()
      }, delay)
    }

    const syncMotionPreference = () => {
      window.clearTimeout(lightTimer)
      window.clearTimeout(flagTimer)
      window.cancelAnimationFrame(starFrame)
      if (reducedMotion.matches) {
        flagPose = 0
        redraw()
        return
      }
      previousStarFrame = -Infinity
      starFrame = window.requestAnimationFrame(animateStars)
      scheduleLightChange()
      scheduleFlagWave()
    }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const frameHeight = frame.getBoundingClientRect().height
      if (width === 0 || height === 0 || frameHeight === 0) return

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const scale = frameHeight / sceneHeight
      const sceneWidth = width / scale
      const drawingHeight = height / scale
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(canvas.width / sceneWidth, 0, 0, canvas.height / drawingHeight, 0, 0)
      sceneSize = { width: sceneWidth, height: drawingHeight }
      redraw()
    })

    observer.observe(canvas)
    reducedMotion.addEventListener('change', syncMotionPreference)
    syncMotionPreference()

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncMotionPreference)
      window.clearTimeout(lightTimer)
      window.clearTimeout(flagTimer)
      window.cancelAnimationFrame(starFrame)
    }
  }, [])

  return (
    <main className="education-page">
      <div className="education-page__hero">
        <header className="education-page__intro">
          <h1>{educationContent.school}</h1>
          <p className="education-page__summary">
            {educationContent.degree}{' '}
            <span className="education-page__dates">
              <span aria-hidden="true">·</span> {educationContent.dates}
            </span>
          </p>
          <p className="education-page__gpa">GPA: <strong>{educationContent.gpa}</strong></p>
          <ul className="education-page__honours" aria-label="Honours and scholarships">
            {educationContent.honours.map(({ title, note }) => (
              <li key={title}>
                {title}{note && <span className="education-page__honour-note"> ({note})</span>}
              </li>
            ))}
          </ul>
          <a className="education-page__details-link" href="#education-details">
            Education details <span aria-hidden="true">↓</span>
          </a>
        </header>
        <ConstellationNav className="star-nav--compact" currentPage="education" />
        <div className="education-page__scene">
          <div className="education-page__frame">
            <canvas
              ref={canvasRef}
              className="education-page__landmark"
              role="img"
              aria-label="Block-character illustration of a stone campus landmark at night, with a red-and-white flag, evergreens, and a cobblestone path leading from the entrance."
            />
          </div>
        </div>
      </div>
      <section className="education-page__details" id="education-details" aria-labelledby="education-details-title">
        <div className="education-page__details-layout">
          <div className="education-page__prose">
            <h2 id="education-details-title">Education details</h2>
            {educationContent.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <p>(P.S. I’m very excited to get my <a href="https://en.wikipedia.org/wiki/Iron_Ring">Iron Ring</a> in the spring.)</p>
          </div>
          <div className="education-page__photos">
            {educationContent.photos.map(({ src, alt, caption }) => (
              <figure className="education-page__photo" key={src}>
                <img src={src} alt={alt} width={1440} height={1920} loading="lazy" decoding="async" />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="education-page__projects" id="notable-projects" aria-labelledby="notable-projects-title">
        <div className="education-page__projects-layout">
          <h2 id="notable-projects-title">Notable Projects</h2>
          <article className="education-page__project">
            <h3>Image Classification with Transfer Learning</h3>
            <p>
              I developed a transfer learning approach for a custom image classification task using Meta’s DINOv3
              vision transformer as the backbone. The model achieved <strong>99.34% validation accuracy</strong>.
            </p>
            <div className="education-page__project-links">
              <a className="education-page__project-link" href="https://github.com/Jacoba91/ECSE-551-A2">
                View on GitHub <span aria-hidden="true">↗</span>
              </a>
              <a
                className="education-page__project-link"
                href="/reports/education/VisionReport.pdf"
                target="_blank"
                rel="noopener"
                aria-label="View Paper for image classification (opens in a new tab)"
              >
                View Paper <span aria-hidden="true">↗</span>
              </a>
            </div>
            <GridAnimation
              createAnimation={createNeuralForwardPass}
              meta={neuralMeta}
              label="Neural network diagram"
              description="Pixel drawings of a cat, dog, truck, and car pass through layers of a neural network to illustrate an image classification prediction."
            />
          </article>
          <article className="education-page__project">
            <h3>Multi-Regime Trading Regression</h3>
            <p>
              I built a ridge regression model to predict next-day volatility-adjusted stock returns across different market regimes.
              The market-neutral strategy achieved an <strong>annualized Sharpe ratio of 2.096 with an estimated holding period of 1.23 trading days</strong> in a held-out
              backtest from 2011 to 2013.
            </p>
            <div className="education-page__project-links">
              <a className="education-page__project-link" href="https://github.com/WLBlackmore/ECSE-551-A1">
                View on GitHub <span aria-hidden="true">↗</span>
              </a>
              <a
                className="education-page__project-link"
                href="/reports/education/ForecastingReport.pdf"
                target="_blank"
                rel="noopener"
                aria-label="View Paper for trading regression (opens in a new tab)"
              >
                View Paper <span aria-hidden="true">↗</span>
              </a>
            </div>
            <GridAnimation
              createAnimation={createCandlestickChart}
              meta={candlestickMeta}
              className="education-page__market-chart"
              label="Candlestick chart"
              description="A scrolling chart of simulated prices with green and red candlesticks, volume bars, and a price marker for the newest candle."
            />
          </article>
          <p className="education-page__projects-note">More projects to come.</p>
        </div>
      </section>
    </main>
  )
}

export default EducationPage

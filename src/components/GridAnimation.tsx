import { useEffect, useRef } from 'react'
import type { GridAnimationFactory, GridAnimationMeta } from '../lib/gridAnimationTypes'
import './GridAnimation.css'

const cellWidth = 10
const cellHeight = 16
const pixelScale = 2
const motionPreference = '(prefers-reduced-motion: reduce)'

type GridAnimationProps = {
  createAnimation: GridAnimationFactory
  meta: GridAnimationMeta
  label: string
  description: string
  className?: string
}

function GridAnimation({ createAnimation, meta, label, description, className }: GridAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const width = meta.cols * cellWidth
  const height = meta.rows * cellHeight
  const frameInterval = 1000 / meta.fps

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const render = createAnimation()
    const preference = window.matchMedia(motionPreference)
    let elapsed = 0
    context.setTransform(pixelScale, 0, 0, pixelScale, 0, 0)
    context.font = '16px "SFMono-Regular", Consolas, "Liberation Mono", monospace'
    context.textBaseline = 'top'

    const paint = (seconds: number) => {
      context.fillStyle = '#02030a'
      context.fillRect(0, 0, width, height)

      for (const [index, { glyph, color }] of render(seconds)) {
        if (glyph === ' ') continue
        context.fillStyle = meta.palette[Number.parseInt(color, 36)]
        context.fillText(glyph, (index % meta.cols) * cellWidth, Math.floor(index / meta.cols) * cellHeight)
      }
    }

    let frame = 0
    let lastPaint: number | undefined
    let visible = false
    const animate = (time: number) => {
      lastPaint ??= time
      if (time - lastPaint >= frameInterval) {
        elapsed += (time - lastPaint) / 1000
        lastPaint = time
        paint(elapsed)
      }
      frame = window.requestAnimationFrame(animate)
    }

    const syncPlayback = () => {
      window.cancelAnimationFrame(frame)
      lastPaint = undefined
      if (preference.matches) paint(4)
      else if (visible) frame = window.requestAnimationFrame(animate)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    })
    paint(preference.matches ? 4 : 0)
    observer.observe(canvas)
    preference.addEventListener('change', syncPlayback)

    return () => {
      observer.disconnect()
      preference.removeEventListener('change', syncPlayback)
      window.cancelAnimationFrame(frame)
    }
  }, [createAnimation, frameInterval, height, meta, width])

  return (
    <figure className={className ? `grid-animation ${className}` : 'grid-animation'}>
      <div className="grid-animation__frame" role="region" aria-label={label} tabIndex={0}>
        <canvas
          ref={canvasRef}
          width={width * pixelScale}
          height={height * pixelScale}
          style={{ minWidth: meta.cols * 6 }}
          role="img"
          aria-label={description}
        />
      </div>
    </figure>
  )
}

export default GridAnimation

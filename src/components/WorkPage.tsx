import { useEffect, useRef } from 'react'
import { drawWorkScene, workSceneHeight, workSceneWidth } from '../workScene'
import ConstellationNav from './ConstellationNav'
import './WorkPage.css'

function WorkPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let sceneSize: { width: number; height: number } | undefined
    let frame = 0
    let previousFrame = -Infinity

    const redraw = (time = performance.now()) => {
      if (!sceneSize) return
      drawWorkScene(context, sceneSize.width, sceneSize.height, reducedMotion.matches ? null : time / 1000)
    }

    const animate = (time: number) => {
      if (time - previousFrame >= 1000 / 15) {
        redraw(time)
        previousFrame = time
      }
      frame = window.requestAnimationFrame(animate)
    }

    const syncMotion = () => {
      window.cancelAnimationFrame(frame)
      if (reducedMotion.matches) redraw()
      else {
        previousFrame = -Infinity
        frame = window.requestAnimationFrame(animate)
      }
    }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const scale = Math.min(width / workSceneWidth, height / workSceneHeight)
      const sceneWidth = width / scale
      const sceneHeight = height / scale
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(canvas.width / sceneWidth, 0, 0, canvas.height / sceneHeight, 0, 0)
      sceneSize = { width: sceneWidth, height: sceneHeight }
      redraw()
    })

    observer.observe(canvas)
    reducedMotion.addEventListener('change', syncMotion)
    syncMotion()

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncMotion)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <main className="work-page">
      <header className="work-page__intro">
        <h1>Versaterm</h1>
        <p>First co-op</p>
      </header>
      <ConstellationNav className="star-nav--compact" currentPage="work" />
      <canvas
        ref={canvasRef}
        className="work-page__scene"
        role="img"
        aria-label="A block-character fire truck and police cruiser with pulsing roof lights sit on a city road beneath twinkling stars."
      />
    </main>
  )
}

export default WorkPage

import { useEffect, useRef } from 'react'
import { workContent } from '../workContent'
import { drawWorkScene, workSceneHeight, workSceneWidth } from '../workScene'
import ConstellationNav from './ConstellationNav'
import './WorkPage.css'

function WorkPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const detailsRef = useRef<HTMLDialogElement>(null)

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
        <h1><a className="work-page__company-link" href={workContent.companyUrl}>{workContent.company}</a></h1>
        <p className="work-page__role">{workContent.role}</p>
        <p className="work-page__role-meta">{workContent.dates} · {workContent.location}</p>
        <p className="work-page__role-summary">{workContent.summary}</p>
        <button
          className="work-page__details-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-controls="work-details"
          onClick={() => detailsRef.current?.showModal()}
        >
          View co-op details
        </button>
      </header>
      <ConstellationNav className="star-nav--compact" currentPage="work" />
      <canvas
        ref={canvasRef}
        className="work-page__scene"
        role="img"
        aria-label="A block-character fire truck and police cruiser with pulsing roof lights sit on a city road beneath twinkling stars."
      />
      <dialog ref={detailsRef} id="work-details" className="work-page__dialog" aria-labelledby="work-details-title">
        <header className="work-page__dialog-header">
          <div>
            <h2 id="work-details-title">
              <a className="work-page__company-link" href={workContent.companyUrl}>{workContent.company}</a>
            </h2>
            <p className="work-page__role">{workContent.role}</p>
            <p className="work-page__role-meta">{workContent.dates} · {workContent.location}</p>
          </div>
          <button className="work-page__dialog-close" type="button" onClick={() => detailsRef.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="work-page__dialog-content">
          <section aria-labelledby="work-overview-title">
            <h3 id="work-overview-title">What I worked on</h3>
            <p>{workContent.overview}</p>
          </section>
          <section aria-labelledby="work-contributions-title">
            <h3 id="work-contributions-title">Contributions</h3>
            <ul className="work-page__contributions">
              {workContent.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}
            </ul>
          </section>
          <section aria-labelledby="work-technologies-title">
            <h3 id="work-technologies-title">Technologies</h3>
            <ul className="work-page__technologies">
              {workContent.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </section>
        </div>
      </dialog>
    </main>
  )
}

export default WorkPage

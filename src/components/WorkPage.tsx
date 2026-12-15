import { useEffect, useRef, useState } from 'react'
import { createHotelMapScene } from '../hotelMapScene'
import { hotelMapIntro, hotelMapTimeline, workContent } from '../workContent'
import { drawWorkScene, vehicleSceneHeight, workSceneHeight, workSceneWidth } from '../workScene'
import ConstellationNav from './ConstellationNav'
import './WorkPage.css'

function WorkPage() {
  const [company, setCompany] = useState<'hotelmap' | 'versaterm'>('hotelmap')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const detailsRef = useRef<HTMLDialogElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas?.parentElement || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const drawScene = company === 'hotelmap' ? createHotelMapScene() : drawWorkScene
    let drawFrame: ((seconds: number | null) => void) | undefined
    let frame = 0
    let previousFrame = -Infinity

    const redraw = (time = performance.now()) => {
      drawFrame?.(reducedMotion.matches ? null : time / 1000)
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

    // Measure the text once per layout change, outside the animation loop.
    const overlays = Array.from(canvas.parentElement.querySelectorAll('.work-page__intro, .star-nav'))
    const observer = new ResizeObserver(() => {
      const { width, height, left, top } = canvas.getBoundingClientRect()
      if (!width || !height) return

      const bounds = overlays.map(element => element.getBoundingClientRect())
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      let scale = Math.min(width / workSceneWidth, height / workSceneHeight)
      if (company === 'versaterm') {
        const spaceBelowText = top + height - Math.max(...bounds.map(box => box.bottom))
        scale = Math.min(scale, Math.max(height / 3, spaceBelowText) / vehicleSceneHeight)
      }
      const sceneWidth = width / scale
      const sceneHeight = height / scale
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      context.setTransform(canvas.width / sceneWidth, 0, 0, canvas.height / sceneHeight, 0, 0)
      const behindText = (x: number, y: number) => {
        const px = left + x * scale
        const py = top + y * scale
        return bounds.some(box => px >= box.left - 16 && px <= box.right + 16
          && py >= box.top - 16 && py <= box.bottom + 16)
      }
      drawFrame = seconds => drawScene(context, sceneWidth, sceneHeight, seconds, behindText)
      redraw()
    })

    observer.observe(canvas)
    overlays.forEach(element => observer.observe(element))
    reducedMotion.addEventListener('change', syncMotion)
    syncMotion()

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', syncMotion)
      window.cancelAnimationFrame(frame)
    }
  }, [company])

  const [roleIndex, setRoleIndex] = useState(0)
  const detail = company === 'hotelmap' ? hotelMapTimeline[roleIndex] : workContent
  const selectRole = (index: number) => {
    setRoleIndex(index)
    detailsRef.current?.scrollTo(0, 0)
    contentRef.current?.scrollTo(0, 0)
  }
  const experience = company === 'hotelmap' ? hotelMapIntro : workContent

  return (
    <main className="work-page">
      <header className="work-page__intro">
        <div className="work-page__companies" role="group" aria-label="Work experiences">
          <button type="button" aria-pressed={company === 'hotelmap'} onClick={() => setCompany('hotelmap')}>
            HotelMap
          </button>
          <button type="button" aria-pressed={company === 'versaterm'} onClick={() => setCompany('versaterm')}>
            Versaterm
          </button>
        </div>
        <div key={company} className={company === 'hotelmap' ? 'work-page__company work-page__company--hotelmap' : 'work-page__company'}>
          <h1><a className="work-page__company-link" href={experience.companyUrl}>{experience.company}</a></h1>
          <p className="work-page__role">{experience.role}</p>
          <p className="work-page__role-meta">{experience.dates} · {experience.location}</p>
          <p className="work-page__role-summary">{experience.summary}</p>
          {company === 'hotelmap' && <p className="work-page__role-summary">{hotelMapIntro.engagements}</p>}
          <button
            className="work-page__details-trigger"
            type="button"
            aria-haspopup="dialog"
            aria-controls="work-details"
            onClick={() => {
              selectRole(0)
              detailsRef.current?.showModal()
            }}
          >
            View details
          </button>
        </div>
      </header>
      <ConstellationNav className="star-nav--compact" currentPage="work" />
      <canvas
        key={company}
        ref={canvasRef}
        className="work-page__scene"
        role="img"
        aria-label={company === 'hotelmap'
          ? 'A brick London hotel beneath twinkling stars, with glowing windows, a streetlamp and a red telephone box reflected in wet pavement.'
          : 'A fire truck and police cruiser flank a streetlamp beneath twinkling stars. Their red and blue lights reflect on the road.'}
      />
      <dialog ref={detailsRef} id="work-details" className="work-page__dialog" data-company={company} aria-labelledby="work-details-title">
        <header className="work-page__dialog-header">
          <div>
            <h2 id="work-details-title">
              <a className="work-page__company-link" href={experience.companyUrl}>{experience.company}</a>
            </h2>
            <p className="work-page__role">{detail.role}</p>
            <p className="work-page__role-meta">{detail.dates} · {experience.location}{company === 'hotelmap' && ` · ${hotelMapTimeline[roleIndex].arrangement}`}</p>
          </div>
          <button className="work-page__dialog-close" type="button" onClick={() => detailsRef.current?.close()}>
            Close <span aria-hidden="true">×</span>
          </button>
        </header>
        <div ref={contentRef} className="work-page__dialog-content">
          {company === 'hotelmap' && (
            <div className="work-page__timeline" role="group" aria-label="Choose a HotelMap engagement">
              {hotelMapTimeline.map((entry, index) => (
                <button key={entry.label} type="button" aria-pressed={roleIndex === index} onClick={() => selectRole(index)}>
                  {entry.label}
                </button>
              ))}
            </div>
          )}
          {detail.contributions && detail.technologies ? (
            <>
              <section aria-labelledby="work-overview-title">
                <h3 id="work-overview-title">What I worked on</h3>
                <p>{detail.overview}</p>
              </section>
              <section aria-labelledby="work-contributions-title">
                <h3 id="work-contributions-title">Contributions</h3>
                <ul className="work-page__contributions">
                  {detail.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}
                </ul>
              </section>
              <section aria-labelledby="work-technologies-title">
                <h3 id="work-technologies-title">Technologies</h3>
                <ul className="work-page__technologies">
                  {detail.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
              </section>
            </>
          ) : (
            <p>{detail.overview}</p>
          )}
        </div>
        {company === 'hotelmap' && (
          <div className="work-page__role-controls">
            <button type="button" disabled={roleIndex === 0} onClick={() => selectRole(roleIndex - 1)}>← Next role</button>
            <button type="button" disabled={roleIndex === hotelMapTimeline.length - 1} onClick={() => selectRole(roleIndex + 1)}>Previous role →</button>
          </div>
        )}
      </dialog>
    </main>
  )
}

export default WorkPage

import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../data/projects'
import Icon from '../ui/Icon'

type CaseStudyProps = {
  project: Project
  onClose: () => void
}

const CaseStudy = ({ project, onClose }: CaseStudyProps) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const { gallery } = project
  const current = gallery[index]
  const move = (step: number) => setIndex(i => (i + step + gallery.length) % gallery.length)

  useEffect(() => {
    const panel = dialog.current!
    const trigger = document.activeElement
    panel.showModal()
    return () => {
      panel.close()
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog ref={dialog} className="study" aria-labelledby="case-title"
      data-track-section={'case:' + project.id}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1)
        if (event.key === 'ArrowRight') move(1)
      }}>
      <div className="study-head">
        <h2 id="case-title">{project.title}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Close case study"><Icon name="close" size={23} /></button>
      </div>
      <div className="study-body">
        <ul className="tags">{project.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
        <div className="story">
          <div><h3>The problem</h3><p>{project.brief}</p></div>
          <div><h3>How I directed AI</h3><p>{project.role}</p></div>
          <div><h3>The result</h3><p>{project.result}</p></div>
        </div>
        <figure>
          <a className="screenshot" href={current.src} target="_blank" rel="noreferrer"
            aria-label={'Open full-size screenshot in a new tab · ' + current.caption}>
            <img key={current.src} src={current.src} alt={current.caption} style={{ aspectRatio: project.galleryRatio }} />
          </a>
          <figcaption>
            <span aria-live="polite">{index + 1} / {gallery.length} · {current.caption}</span>
            <div className="actions">
              <button aria-label="Previous screenshot" className="icon-button" onClick={() => move(-1)}><Icon className="rotate-180" name="arrowRight" /></button>
              <button aria-label="Next screenshot" className="icon-button" onClick={() => move(1)}><Icon name="arrowRight" /></button>
            </div>
          </figcaption>
        </figure>
        <div className="actions">
          {project.links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="btn small"
              data-track-link={project.id + ':' + label}>{label} <Icon name="arrowUpRight" /></a>
          ))}
          <a className="btn small primary" href="#contact" onClick={onClose}>Discuss a project <Icon name="arrowDown" /></a>
        </div>
      </div>
    </dialog>
  )
}

export default CaseStudy

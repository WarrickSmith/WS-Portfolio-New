import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, type PointerEvent } from 'react'
import type { Project } from '../../data/projects'
import Icon from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { AiChips, StackChips } from './Chips'

type ProjectFeatureProps = {
  project: Project
  onOpen: (id: string) => void
  isOpen: boolean
}

const setSpotlight = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

const ProjectFeature = ({ project, onOpen, isOpen }: ProjectFeatureProps) => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 30%'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const imageY = useTransform(scrollYProgress, [0, 1], ['-6%', '0%'])

  return (
    <article
      ref={ref}
      data-track-section={`project:${project.id}`}
      className="grid gap-10 border-t border-border-subtle py-16 tablet:py-24 desktop:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] desktop:gap-16"
    >
      <div className="desktop:sticky desktop:top-28 desktop:self-start">
        <Reveal y={16}>
          <p className="flex items-center gap-3 font-mono text-label uppercase text-text-tertiary">
            <span className="text-text-accent">{project.index}</span>
            {project.kicker}
          </p>
          <h3 className="mt-5 text-h1 text-text-primary">{project.title}</h3>
          <p className="mt-4 text-lead text-text-primary/90">{project.tagline}</p>
          <p className="mt-4 text-body text-text-secondary">{project.summary}</p>
          <AiChips items={project.orchestration} className="mt-6" />
          <StackChips items={project.stack} className="mt-4" />

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-radius-md border border-border-subtle bg-border-subtle">
            {project.facts.map((fact) => (
              <div key={fact.label} className="bg-bg-base px-4 py-3.5">
                <dt className="sr-only">{fact.label}</dt>
                <dd className="text-h3 text-text-primary">{fact.value}</dd>
                <dd className="font-mono text-[0.6875rem] text-text-tertiary">{fact.label}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpen(project.id)}
              data-track-link={`case:${project.id}`}
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-border-hover px-5 text-body-sm font-semibold text-text-primary transition-colors hover:border-border-accent hover:text-text-accent"
            >
              Read the case study
              <Icon name="arrowRight" size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                data-track-link={`${project.id}:${link.label}`}
                className="inline-flex h-11 items-center gap-1.5 px-2 text-body-sm text-text-secondary transition-colors hover:text-text-accent"
              >
                {link.label}
                <Icon name="arrowUpRight" size={14} />
              </a>
            ))}
            {project.note ? (
              <span className="font-mono text-[0.6875rem] text-text-tertiary">{project.note}</span>
            ) : null}
          </div>
        </Reveal>
      </div>

      <div className="space-y-5">
        <motion.button
          type="button"
          onClick={() => onOpen(project.id)}
          onPointerMove={setSpotlight}
          data-cursor="view"
          aria-label={`Open the ${project.title} case study`}
          style={{ scale }}
          className="group relative block w-full origin-top cursor-pointer text-left motion-safe:pointer-fine:cursor-none"
        >
          <motion.div
            layoutId={`cover-${project.id}`}
            className="media-frame aspect-[16/10]"
            style={{ opacity: isOpen ? 0 : 1 }}
          >
            <motion.img
              src={project.cover.src}
              alt={project.cover.alt}
              loading="lazy"
              decoding="async"
              style={{ y: imageY }}
              className="h-[112%] w-full object-cover object-top transition-[filter] duration-700 group-hover:brightness-110"
            />
            <span aria-hidden="true" className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          </motion.div>
        </motion.button>

        {project.gallery.length > 0 ? (
          <div>
            {project.galleryTitle ? (
              <p className="mb-3 font-mono text-label uppercase text-text-tertiary">{project.galleryTitle}</p>
            ) : null}
            <div className={project.gallery.length === 3 ? 'grid grid-cols-3 gap-3 tablet:gap-5' : 'grid gap-5 tablet:grid-cols-2'}>
              {project.gallery.map((image, index) => (
                <Reveal key={image.src} delay={index * 0.08} y={20}>
                  <figure>
                    <div className="media-frame aspect-[16/10]">
                      <img
                        src={image.src}
                        alt={image.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    {image.caption ? (
                      <figcaption className="mt-2.5 font-mono text-[0.6875rem] text-text-tertiary">
                        {image.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default ProjectFeature

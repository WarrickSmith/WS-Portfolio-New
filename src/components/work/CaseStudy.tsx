import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import type { Project } from '../../data/projects'
import useFocusTrap from '../../hooks/useFocusTrap'
import Icon from '../ui/Icon'
import { EASE } from '../ui/Reveal'
import { AiChips, StackChips } from './Chips'

// Same spring family as the previous site's card expansions.
const LAYOUT_SPRING = { type: 'spring', stiffness: 190, damping: 24, mass: 1 } as const

type CaseStudyProps = {
  project: Project
  onClose: () => void
}

const Section = ({ label, text, delay }: { label: string; text: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, ease: EASE, delay }}
  >
    <p className="font-mono text-label uppercase text-text-accent">{label}</p>
    <p className="mt-3 text-body text-text-secondary">{text}</p>
  </motion.div>
)

const CaseStudy = ({ project, onClose }: CaseStudyProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useFocusTrap(panelRef)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbar}px`
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
      window.removeEventListener('keydown', onKey)
      previous?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-[58]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-${project.id}-title`}
        data-track-section={`case:${project.id}`}
        className="absolute inset-0 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto max-w-[80rem] px-4 pb-24 pt-4 tablet:px-8 tablet:pt-8">
          <div className="sticky top-4 z-10 flex justify-end tablet:top-8">
            <motion.button
              ref={closeRef}
              type="button"
              onClick={onClose}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="grid h-12 w-12 place-items-center rounded-full border border-border-hover bg-bg-surface/80 text-text-primary backdrop-blur-xl transition-colors hover:border-border-accent hover:text-text-accent"
            >
              <span className="sr-only">Close case study</span>
              <Icon name="close" size={18} />
            </motion.button>
          </div>

          <motion.div
            layoutId={`cover-${project.id}`}
            transition={LAYOUT_SPRING}
            className="media-frame -mt-12 aspect-[16/10] tablet:-mt-16"
          >
            <img src={project.cover.src} alt={project.cover.alt} className="h-full w-full object-cover object-top" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="relative mt-[-1px] rounded-b-[var(--radius-lg)] border border-t-0 border-border-subtle bg-bg-surface px-5 py-10 tablet:px-12 tablet:py-14"
          >
            <p className="font-mono text-label uppercase text-text-tertiary">
              <span className="text-text-accent">{project.index}</span> &nbsp;{project.kicker}
            </p>
            <h2 id={`case-${project.id}-title`} className="mt-4 text-display text-text-primary">
              {project.title}
            </h2>
            <p className="mt-5 max-w-[40ch] text-lead text-text-primary/90">{project.tagline}</p>
            <AiChips items={project.orchestration} className="mt-6" />
            <StackChips items={project.stack} className="mt-4" />

            <div className="mt-12 grid gap-10 desktop:grid-cols-3">
              <Section label="The brief" text={project.brief} delay={0.3} />
              <Section label="My role" text={project.role} delay={0.38} />
              <Section label="The result" text={project.result} delay={0.46} />
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-radius-md border border-border-subtle bg-border-subtle tablet:grid-cols-4">
              {project.facts.map((fact) => (
                <div key={fact.label} className="bg-bg-surface px-5 py-5">
                  <dt className="font-mono text-[0.6875rem] text-text-tertiary">{fact.label}</dt>
                  <dd className="mt-1 text-h2 text-text-primary">{fact.value}</dd>
                </div>
              ))}
            </dl>

            {project.gallery.length > 0 ? (
              <div className="mt-12">
                {project.galleryTitle ? (
                  <p className="mb-4 font-mono text-label uppercase text-text-tertiary">{project.galleryTitle}</p>
                ) : null}
                <div className="grid gap-6 tablet:grid-cols-2">
                  {project.gallery.map((image) => (
                    <figure key={image.src} className={project.gallery.length === 1 ? 'tablet:col-span-2' : undefined}>
                      <div className="media-frame">
                        <img src={image.src} alt={image.alt} loading="lazy" className="w-full" />
                      </div>
                      {image.caption ? (
                        <figcaption className="mt-2.5 font-mono text-[0.6875rem] text-text-tertiary">{image.caption}</figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-border-subtle pt-8">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  data-track-link={`${project.id}:${link.label}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-accent-primary px-5 text-body-sm font-semibold text-text-inverse transition-[filter] hover:brightness-110"
                >
                  {link.label} <Icon name="arrowUpRight" size={14} />
                </a>
              ))}
              {project.note ? <span className="font-mono text-caption text-text-tertiary">{project.note}</span> : null}
              <a
                href="#contact"
                onClick={onClose}
                className="ml-auto inline-flex h-11 items-center gap-2 rounded-full border border-border-hover px-5 text-body-sm font-semibold text-text-primary transition-colors hover:border-border-accent hover:text-text-accent"
              >
                Build something like this <Icon name="arrowRight" size={14} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default CaseStudy

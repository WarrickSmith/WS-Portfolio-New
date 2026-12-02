import { AnimatePresence, LayoutGroup } from 'framer-motion'
import { useCallback, useState } from 'react'
import { platform, projects } from '../../data/projects'
import { trackEvent } from '../../tracking/engagement'
import { Reveal } from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'
import CaseStudy from './CaseStudy'
import ProjectFeature from './ProjectFeature'
import ViewCursor from './ViewCursor'

const Work = () => {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = projects.find((project) => project.id === openId) ?? null

  const handleOpen = useCallback((id: string) => {
    trackEvent('project', id)
    setOpenId(id)
  }, [])
  const handleClose = useCallback(() => setOpenId(null), [])

  return (
    <section id="work" data-track-section="work" className="relative mx-auto max-w-[96rem] px-5 pt-28 tablet:px-10 tablet:pt-40">
      <SectionHeader
        index="01"
        label="Selected work"
        title={['Products built', 'by directing agents.']}
        aside={
          <>
            Every project below was specified, built and tested by AI agents working to my brief, my rules and my
            review. The gold tags show how.
          </>
        }
      />

      <LayoutGroup>
        <div className="mt-16 tablet:mt-24">
          {projects.map((project) => (
            <ProjectFeature key={project.id} project={project} onOpen={handleOpen} isOpen={openId === project.id} />
          ))}
        </div>
        <AnimatePresence>
          {open ? <CaseStudy key={open.id} project={open} onClose={handleClose} /> : null}
        </AnimatePresence>
      </LayoutGroup>

      <Reveal className="flex flex-col gap-3 border-t border-border-subtle py-10 tablet:flex-row tablet:items-center tablet:justify-between">
        <p className="font-mono text-label uppercase text-text-tertiary">{platform.title}</p>
        <p className="max-w-[60ch] text-body-sm text-text-secondary">{platform.text}</p>
      </Reveal>
      <ViewCursor />
    </section>
  )
}

export default Work

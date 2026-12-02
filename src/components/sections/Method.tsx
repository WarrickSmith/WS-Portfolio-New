import { motion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { method } from '../../data/site'
import { EASE } from '../ui/Reveal'
import SectionHeader from '../ui/SectionHeader'

const Method = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  return (
    <section
      id="method"
      data-track-section="method"
      className="relative mx-auto max-w-[96rem] px-5 pt-28 tablet:px-10 tablet:pt-40"
    >
      <SectionHeader
        index="02"
        label="Method"
        title={['I set the brief.', 'Agents do the volume.']}
        aside="The same five stages on every project. My judgement at each gate; specialist agents in between."
      />

      <div ref={ref} className="relative mt-16 tablet:mt-24">
        {/* Track: horizontal on desktop, vertical on smaller screens */}
        <div aria-hidden="true" className="absolute left-[11px] top-0 h-full w-px bg-border-subtle desktop:left-0 desktop:top-[11px] desktop:h-px desktop:w-full" />
        <motion.div
          aria-hidden="true"
          style={{ scaleY: progress }}
          className="absolute left-[11px] top-0 h-full w-px origin-top bg-accent-primary desktop:hidden"
        />
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className="absolute left-0 top-[11px] hidden h-px w-full origin-left bg-accent-primary desktop:block"
        />

        <ol className="relative grid gap-12 desktop:grid-cols-5 desktop:gap-8">
          {method.map((step, index) => (
            <motion.li
              key={step.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 0.9, ease: EASE, delay: index * 0.08 }}
              className="relative pl-12 desktop:pl-0 desktop:pt-14"
            >
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 grid h-[23px] w-[23px] place-items-center rounded-full border border-border-accent bg-bg-base"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" />
              </span>
              <p className="font-mono text-label text-text-accent">{step.id}</p>
              <h3 className="mt-2 text-h2 text-text-primary">{step.title}</h3>
              <dl className="mt-5 space-y-4 text-body-sm">
                <div>
                  <dt className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-text-tertiary">Me</dt>
                  <dd className="mt-1 text-text-primary/90">{step.me}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-text-tertiary">Agents</dt>
                  <dd className="mt-1 text-text-secondary">{step.agents}</dd>
                </div>
              </dl>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Method

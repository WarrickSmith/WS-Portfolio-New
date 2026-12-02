import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { profile } from '../../data/site'
import Icon from '../ui/Icon'
import Magnetic from '../ui/Magnetic'
import { EASE, MaskLines } from '../ui/Reveal'
import AgentLog from './AgentLog'
import OrchestrationField from './OrchestrationField'

const Hero = ({ ready }: { ready: boolean }) => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])

  return (
    <section
      ref={ref}
      id="top"
      data-track-section="hero"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 desktop:[mask-image:linear-gradient(to_right,transparent_22%,black_58%)]"
        style={{ opacity: fieldOpacity }}
      >
        <OrchestrationField className="h-full w-full" />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg-base to-transparent"
      />

      <motion.div
        style={{ y: textY }}
        className="relative z-10 mx-auto flex w-full max-w-[96rem] flex-1 flex-col justify-end px-5 pb-14 pt-32 tablet:px-10 desktop:justify-center desktop:pb-24"
      >
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
          className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-label uppercase text-text-secondary"
        >
          <span className="text-text-primary">{profile.name}</span>
          <span className="h-px w-6 bg-border-hover" />
          <span className="text-text-accent">{profile.role}</span>
        </motion.p>

        <h1 className="text-mega text-text-primary">
          {ready ? (
            <MaskLines
              immediate
              delay={0.15}
              stagger={0.12}
              lines={[
                profile.headline[0],
                <span key="b" className="text-text-accent">
                  {profile.headline[1]}
                </span>,
              ]}
            />
          ) : (
            <span className="block opacity-0">{profile.headline.join(' ')}</span>
          )}
        </h1>

        <div className="mt-10 flex max-w-[34rem] flex-col gap-8 desktop:mt-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
            className="space-y-5"
          >
            <p className="text-lead text-text-secondary">{profile.intro}</p>
            <AgentLog />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a
                href="#work"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent-primary px-6 text-body-sm font-semibold text-text-inverse transition-[filter] hover:brightness-110"
              >
                See the work
                <Icon name="arrowDown" size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border-hover px-6 text-body-sm font-semibold text-text-primary transition-colors hover:border-border-accent hover:text-text-accent"
              >
                Start a conversation
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.1 }}
        className="relative z-10 mx-auto hidden w-full max-w-[96rem] items-center justify-between px-10 pb-8 font-mono text-label uppercase text-text-tertiary desktop:flex"
      >
        <span>Scroll</span>
        <span>{profile.location}</span>
      </motion.div>
    </section>
  )
}

export default Hero

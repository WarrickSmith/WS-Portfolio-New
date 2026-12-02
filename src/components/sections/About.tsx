import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import portrait from '../../assets/work/warrick.webp'
import { about, profile, timeline } from '../../data/site'
import { EASE, MaskLines, Reveal } from '../ui/Reveal'

const About = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const portraitY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section
      id="about"
      data-track-section="about"
      className="relative mx-auto max-w-[96rem] px-5 pt-28 tablet:px-10 tablet:pt-40"
    >
      <div className="grid gap-14 desktop:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] desktop:gap-24">
        <div ref={ref} className="desktop:sticky desktop:top-28 desktop:self-start">
          <Reveal y={12}>
            <p className="mb-6 flex items-center gap-3 font-mono text-label uppercase text-text-tertiary">
              <span className="text-text-accent">03</span>
              <span className="h-px w-8 bg-border-hover" />
              About
            </p>
          </Reveal>
          <Reveal className="group relative aspect-[4/5] max-w-md overflow-hidden rounded-[var(--radius-xl)] border border-border-subtle bg-black">
            <motion.img
              src={portrait}
              alt={`Portrait of ${profile.name}`}
              loading="lazy"
              style={{ y: portraitY }}
              className="absolute inset-0 h-[116%] w-full object-cover object-top opacity-90 transition-opacity duration-700 group-hover:opacity-100"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            <div aria-hidden="true" className="absolute inset-0 bg-accent-primary mix-blend-multiply opacity-0 transition-opacity duration-700 group-hover:opacity-30" />
            <p className="absolute bottom-5 left-5 font-mono text-label uppercase text-text-secondary">
              {profile.name} · {profile.location.split(',')[0]}
            </p>
          </Reveal>
        </div>

        <div>
          <h2 className="text-display text-text-primary">
            <MaskLines lines={about.title.split('. ').map((part, i, all) => (i < all.length - 1 ? `${part}.` : part))} />
          </h2>
          <div className="mt-10 max-w-[56ch] space-y-5">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal key={index} delay={index * 0.08}>
                <p className="text-lead text-text-secondary">{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <ol className="mt-16 border-t border-border-subtle">
            {timeline.map((item, index) => (
              <motion.li
                key={item.role}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.8, ease: EASE, delay: index * 0.06 }}
                className="group grid gap-2 border-b border-border-subtle py-6 tablet:grid-cols-[8rem_minmax(0,1fr)] tablet:gap-8"
              >
                  <p className="font-mono text-caption text-text-tertiary transition-colors group-hover:text-text-accent">
                    {item.period}
                  </p>
                  <div>
                    <p className="text-h3 text-text-primary">
                      {item.role} <span className="font-normal text-text-tertiary">— {item.org}</span>
                    </p>
                    <p className="mt-1.5 text-body-sm text-text-secondary">{item.note}</p>
                  </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default About

import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { stats, type Stat } from '../../data/site'
import { Reveal } from '../ui/Reveal'

const Counter = ({ stat }: { stat: Stat }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? stat.value : 0)

  useEffect(() => {
    if (!inView || reduced) return
    const controls = animate(0, stat.value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduced, stat.value])

  return (
    <span ref={ref} className="tabular-nums">
      {stat.prefix}
      {value.toLocaleString('en-NZ')}
      <span className="text-text-accent">{stat.suffix}</span>
    </span>
  )
}

const Stats = () => (
  <section aria-label="Results at a glance" className="relative border-y border-border-subtle">
    <div className="mx-auto grid max-w-[96rem] grid-cols-2 desktop:grid-cols-4">
      {stats.map((stat, index) => (
        <Reveal
          key={stat.label}
          delay={index * 0.08}
          className="group relative border-border-subtle px-5 py-10 tablet:px-10 tablet:py-14 [&:not(:last-child)]:border-r max-desktop:[&:nth-child(2)]:border-r-0 max-desktop:[&:nth-child(-n+2)]:border-b"
        >
          <p className="font-mono text-label uppercase text-text-tertiary">{stat.label}</p>
          <p className="mt-4 text-h1 text-text-primary">
            <Counter stat={stat} />
          </p>
          <p className="mt-3 max-w-[26ch] text-body-sm text-text-secondary">{stat.detail}</p>
        </Reveal>
      ))}
    </div>
  </section>
)

export default Stats

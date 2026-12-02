import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export const EASE = [0.16, 1, 0.3, 1] as const

type RevealProps = HTMLMotionProps<'div'> & {
  children: ReactNode
  delay?: number
  y?: number
}

/** Fades and lifts its children the first time they scroll into view. */
export const Reveal = ({ children, delay = 0, y = 28, className, ...props }: RevealProps) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -12% 0px' }}
    transition={{ duration: 0.9, ease: EASE, delay }}
    className={className}
    {...props}
  >
    {children}
  </motion.div>
)

type MaskLinesProps = {
  lines: readonly ReactNode[]
  className?: string
  lineClassName?: string
  delay?: number
  stagger?: number
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean
}

/**
 * Slides each line up from behind a mask: the signature headline reveal.
 * The in-view trigger sits on the wrapper: a line hidden behind its own mask never
 * counts as intersecting, so observing the lines themselves would never fire.
 */
export const MaskLines = ({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  immediate = false,
}: MaskLinesProps) => (
  <motion.span
    className={cn('block', className)}
    initial="hidden"
    {...(immediate
      ? { animate: 'visible' }
      : { whileInView: 'visible', viewport: { once: true, margin: '0px 0px -8% 0px' } })}
  >
    {lines.map((line, index) => (
      <span key={index} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
        <motion.span
          className={cn('block will-change-transform', lineClassName)}
          variants={{
            hidden: { y: '108%' },
            visible: { y: '0%', transition: { duration: 1.05, ease: EASE, delay: delay + index * stagger } },
          }}
        >
          {line}
        </motion.span>
      </span>
    ))}
  </motion.span>
)

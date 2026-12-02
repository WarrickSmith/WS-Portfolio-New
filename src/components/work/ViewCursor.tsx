import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

/**
 * A gold "View case" disc that follows a fine pointer while it is over any element
 * marked data-cursor="view". Hidden for touch and reduced motion.
 */
const ViewCursor = () => {
  const [active, setActive] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 })

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    setEnabled(true)
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      const target = event.target instanceof Element ? event.target.closest('[data-cursor="view"]') : null
      setActive(Boolean(target))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[55]"
      style={{ x: sx, y: sy }}
    >
      <AnimatePresence>
        {active ? (
          <motion.div
            key="cursor"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="-ml-12 -mt-12 grid h-24 w-24 place-items-center rounded-full bg-accent-primary text-center font-mono text-[0.625rem] font-semibold uppercase leading-tight tracking-[0.12em] text-text-inverse shadow-glow"
          >
            View
            <br />
            case ↗
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}

export default ViewCursor

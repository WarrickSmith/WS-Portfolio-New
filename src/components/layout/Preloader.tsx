import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const STORAGE_KEY = 'ws.preloaded'
const LINES = ['spawning agents', 'loading context', 'ready']

const alreadyShown = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * A ~1.3s boot sequence on the first visit of a session. Skipped for repeat views
 * and reduced motion, and dismissable with a click or any key.
 */
const Preloader = ({ onDone }: { onDone: () => void }) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return !alreadyShown()
  })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!visible) {
      onDone()
      return
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* private mode: show again next time, harmless */
    }
    const startedAt = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / 1100)
      setCount(Math.round(100 * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
      else window.setTimeout(() => setVisible(false), 180)
    }
    frame = requestAnimationFrame(tick)
    const skip = () => setVisible(false)
    window.addEventListener('keydown', skip)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', skip)
    }
  }, [visible, onDone])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible ? (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Loading"
          onClick={() => setVisible(false)}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-bg-surface p-5 tablet:p-10"
          style={{ clipPath: 'inset(0 0 0% 0)' }}
        >
          <div className="space-y-1 font-mono text-caption text-text-tertiary">
            {LINES.map((line, i) => (
              <motion.p
                key={line}
                initial={{ opacity: 0 }}
                animate={{ opacity: count > i * 38 ? 1 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-text-accent">›</span> {line}
                {i === LINES.length - 1 ? '' : '…'}
              </motion.p>
            ))}
          </div>
          <div className="flex items-end justify-between">
            <p className="font-mono text-label uppercase text-text-secondary">Warrick Smith</p>
            <p className="font-sans text-mega tabular-nums text-text-primary">
              {count}
              <span className="text-text-accent">%</span>
            </p>
          </div>
          <motion.div
            className="absolute bottom-0 left-0 h-px bg-accent-primary"
            style={{ width: `${count}%` }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export default Preloader

import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import { paintField, prepareLights } from './field'

const OrchestrationField = () => {
  const base = useRef<HTMLCanvasElement>(null)
  const lights = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(false)
  const time = useRef(0)
  const draw = useRef<(seconds: number) => void>(() => {})

  useEffect(() => {
    const canvas = base.current!
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(canvas)
    const size = new ResizeObserver(() => {
      paintField(canvas)
      draw.current = prepareLights(lights.current!)
      draw.current(time.current)
    })
    size.observe(canvas)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setPaused(motion.matches)
    motion.addEventListener('change', onChange)
    return () => {
      observer.disconnect()
      size.disconnect()
      motion.removeEventListener('change', onChange)
    }
  }, [])

  useEffect(() => {
    if (paused || !visible) return
    let previous = performance.now()
    let frame: number
    const animate = (now: number) => {
      if (now - previous >= 32) {
        time.current += Math.min(now - previous, 60) / 1000
        previous = now
        draw.current(time.current)
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [paused, visible])

  return (
    <div className="field">
      <div className="knot" aria-hidden="true">
        <canvas ref={base} />
        <canvas ref={lights} />
      </div>
      <button className="icon-button" aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(!paused)}>
        <Icon name={paused ? 'play' : 'pause'} size={15} />
      </button>
    </div>
  )
}

export default OrchestrationField

import { useEffect } from 'react'
import { startVisitorTracking } from '../tracking/visitor'

/** Starts engagement capture and unique-visitor notifications once the page is idle. */
export const VisitorTracker = () => {
  useEffect(() => {
    const run = () => startVisitorTracking()
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(run, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(run, 1500)
    return () => window.clearTimeout(id)
  }, [])

  return null
}

export default VisitorTracker

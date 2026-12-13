import { useEffect } from 'react'
import { startVisitorTracking } from '../tracking/visitor'

export const VisitorTracker = () => {
  // Register pagehide early enough for quick visits. The tracker is idempotent.
  useEffect(startVisitorTracking, [])
  return null
}

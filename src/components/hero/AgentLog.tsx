import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { agentLog } from '../../data/site'

const TYPE_MS = 28
const HOLD_MS = 2200

/** A one-line terminal that types out real events from the featured projects. */
const AgentLog = () => {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [chars, setChars] = useState(0)
  const entry = agentLog[index]

  useEffect(() => {
    if (reduced) return
    if (chars < entry.text.length) {
      const id = window.setTimeout(() => setChars((c) => c + 1), TYPE_MS)
      return () => window.clearTimeout(id)
    }
    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % agentLog.length)
      setChars(0)
    }, HOLD_MS)
    return () => window.clearTimeout(id)
  }, [chars, entry.text.length, reduced])

  const shown = reduced ? entry.text : entry.text.slice(0, chars)

  return (
    <p
      className="flex min-h-6 items-center gap-2 font-mono text-caption text-text-secondary"
      aria-label="Recent agent activity"
    >
      <span className="text-text-accent">›</span>
      <span className="text-text-tertiary">{entry.agent}</span>
      <span aria-live="off">{shown}</span>
      <span aria-hidden="true" className="inline-block h-3.5 w-[7px] translate-y-[1px] animate-caret bg-text-accent/80" />
    </p>
  )
}

export default AgentLog

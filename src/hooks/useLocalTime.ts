import { useEffect, useState } from 'react'

const format = (timeZone: string) => {
  const now = new Date()
  const time = new Intl.DateTimeFormat('en-NZ', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)
  const zone =
    new Intl.DateTimeFormat('en-NZ', { timeZone, timeZoneName: 'short' })
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value ?? ''
  return `${time} ${zone}`
}

/** The current time in a fixed IANA zone, refreshed every 15 seconds. */
const useLocalTime = (timeZone: string) => {
  const [value, setValue] = useState(() => format(timeZone))

  useEffect(() => {
    const id = window.setInterval(() => setValue(format(timeZone)), 15000)
    return () => window.clearInterval(id)
  }, [timeZone])

  return value
}

export default useLocalTime

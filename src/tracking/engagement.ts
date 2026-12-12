/**
 * Collects what a visitor actually looked at, for the visitor email:
 * sections seen, case studies opened, links clicked, scroll depth and visible time.
 * Nothing is stored or sent from here; visitor.ts reads the summary when it sends.
 */

type EngagementState = {
  sections: string[]
  projects: string[]
  links: string[]
  maxScroll: number
  visibleMs: number
  visibleSince: number | null
}

const state: EngagementState = {
  sections: [],
  projects: [],
  links: [],
  maxScroll: 0,
  visibleMs: 0,
  visibleSince: null,
}

let started = false

const addUnique = (list: string[], value: string) => {
  if (!list.includes(value)) list.push(value)
}

export const trackEvent = (kind: 'project' | 'link', value: string) => {
  addUnique(kind === 'project' ? state.projects : state.links, value)
}

const onScroll = () => {
  const doc = document.documentElement
  const scrollable = doc.scrollHeight - window.innerHeight
  if (scrollable <= 0) return
  state.maxScroll = Math.max(state.maxScroll, Math.round((window.scrollY / scrollable) * 100))
}

const isHidden = () => document.visibilityState === 'hidden'

const onVisibility = () => {
  if (isHidden()) {
    if (state.visibleSince !== null) state.visibleMs += performance.now() - state.visibleSince
    state.visibleSince = null
  } else {
    state.visibleSince = performance.now()
  }
}

const onClick = (event: MouseEvent) => {
  const target = event.target instanceof Element ? event.target.closest('[data-track-link]') : null
  const name = target?.getAttribute('data-track-link')
  if (name) addUnique(state.links, name)
}

export const startEngagement = () => {
  if (started || typeof window === 'undefined') return
  started = true
  state.visibleSince = isHidden() ? null : performance.now()

  // The project grid and sections are static. Case study opens use trackEvent directly.
  // Use pixels because IntersectionObserver percentage margins can depend on viewport width.
  let observer: IntersectionObserver | undefined
  const observeSections = () => {
    observer?.disconnect()
    const inset = Math.round(window.innerHeight * 0.4)
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const name = entry.target.getAttribute('data-track-section')
        if (entry.isIntersecting && name) addUnique(state.sections, name)
      }
    }, { rootMargin: `-${inset}px 0px` })
    document.querySelectorAll('[data-track-section]').forEach(el => observer?.observe(el))
  }
  observeSections()
  onScroll()
  window.addEventListener('resize', observeSections)
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('click', onClick, { capture: true })
}

export const visibleSeconds = () => {
  const live = state.visibleSince !== null ? performance.now() - state.visibleSince : 0
  return Math.round((state.visibleMs + live) / 1000)
}

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  return `${m}m ${String(seconds % 60).padStart(2, '0')}s`
}

export const engagementSummary = () => {
  const seconds = visibleSeconds()
  const sections = state.sections.filter((s) => !s.startsWith('project:') && !s.startsWith('case:'))
  const projectsSeen = state.sections.filter((s) => s.startsWith('project:')).map((s) => s.slice(8))
  return {
    timeOnSite: formatDuration(seconds),
    seconds,
    maxScroll: `${state.maxScroll}%`,
    sections: sections.join(', ') || 'none',
    projectsSeen: projectsSeen.join(', ') || 'none',
    projectsOpened: state.projects.join(', ') || 'none',
    links: state.links.join(', ') || 'none',
    headline:
      seconds < 8
        ? 'Bounced within seconds'
        : `${formatDuration(seconds)} on site · scrolled ${state.maxScroll}% · ${state.projects.length} case ${state.projects.length === 1 ? 'study' : 'studies'} opened`,
  }
}

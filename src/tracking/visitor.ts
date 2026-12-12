// One report per browser per 24 hours, on exit or after 60 visible seconds.
// The server looks up location and sends the email. See docs/visitor-notifications.md.
import { DEBUG_VISITOR_TRACKING as DEBUG, ENABLE_VISITOR_TRACKING } from '../config/env'
import type { UTMParams, VisitorIdentity } from '../types/visitor.types'
import { engagementSummary, startEngagement, visibleSeconds } from './engagement'

const IDENTITY_KEY = 'ws.visitor'
const OWNER_KEY = 'ws.owner'
const LEGACY_KEY = 'visitor_notification_sent'
const SESSION_GAP_MS = 30 * 60 * 1000
const NOTIFY_INTERVAL_MS = 24 * 60 * 60 * 1000
const SEND_AFTER_VISIBLE_S = 60
const BOT_PATTERN = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|monitor|uptime/i

const log = (...args: unknown[]) => {
  if (DEBUG) console.log('[visitor]', ...args)
}

const storage = {
  get(key: string) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* storage blocked: the visitor simply looks new next time */
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  },
}

const randomId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const disableReports = () => storage.set(OWNER_KEY, '1')

/** Reads ?owner=on / ?owner=off, then strips it from the address bar. */
const applyOwnerFlag = () => {
  const url = new URL(window.location.href)
  const flag = url.searchParams.get('owner')
  if (flag === null) return
  if (flag === 'off') storage.remove(OWNER_KEY)
  else disableReports()
  url.searchParams.delete('owner')
  window.history.replaceState(null, '', url.toString())
  console.info(`Visitor notifications ${flag === 'off' ? 're-enabled' : 'disabled'} for this browser.`)
}

const isAutomated = () =>
  navigator.webdriver === true ||
  BOT_PATTERN.test(navigator.userAgent) ||
  (document as Document & { prerendering?: boolean }).prerendering === true

const readIdentity = (): VisitorIdentity | null => {
  try {
    const value = JSON.parse(storage.get(IDENTITY_KEY) ?? 'null')
    return typeof value?.id === 'string' && Number.isInteger(value.visits) ? value : null
  } catch {
    return null
  }
}

/** Counts a new visit after a 30-minute gap. */
const touchIdentity = (): VisitorIdentity => {
  const now = new Date()
  let identity = readIdentity()

  if (!identity?.id) {
    identity = { id: randomId(), firstSeen: now.toISOString(), lastSeen: now.toISOString(), visits: 1, lastNotified: null }
    storage.set(IDENTITY_KEY, JSON.stringify(identity))
    return identity
  }

  if (now.getTime() - new Date(identity.lastSeen).getTime() > SESSION_GAP_MS) identity.visits += 1
  identity.lastSeen = now.toISOString()
  storage.set(IDENTITY_KEY, JSON.stringify(identity))
  return identity
}

const parseBrowser = (ua: string) => {
  const pick = (re: RegExp, name: string) => {
    const m = ua.match(re)
    return m ? `${name} ${m[1]}` : null
  }
  return (
    pick(/Edg\/([\d.]+)/, 'Edge') ??
    pick(/OPR\/([\d.]+)/, 'Opera') ??
    pick(/Firefox\/([\d.]+)/, 'Firefox') ??
    (ua.includes('Chrome/') ? pick(/Chrome\/([\d.]+)/, 'Chrome') : null) ??
    (ua.includes('Safari/') ? pick(/Version\/([\d.]+)/, 'Safari') : null) ??
    'Unknown'
  )
}

const parseOS = (ua: string) => {
  if (ua.includes('Windows NT 10.0')) return 'Windows 10/11'
  if (ua.includes('Windows NT')) return 'Windows'
  if (/iPhone|iPad|iPod/.test(ua)) {
    const m = ua.match(/OS ([\d_]+)/)
    return m ? `iOS ${m[1].replace(/_/g, '.')}` : 'iOS'
  }
  if (ua.includes('Mac OS X')) {
    const m = ua.match(/Mac OS X ([\d_]+)/)
    return m ? `macOS ${m[1].replace(/_/g, '.')}` : 'macOS'
  }
  if (ua.includes('Android')) {
    const m = ua.match(/Android ([\d.]+)/)
    return m ? `Android ${m[1]}` : 'Android'
  }
  if (ua.includes('CrOS')) return 'ChromeOS'
  if (ua.includes('Linux')) return 'Linux'
  return 'Unknown'
}

const deviceType = () => {
  const touch = navigator.maxTouchPoints > 0
  if (touch && window.innerWidth < 768) return 'mobile'
  if (touch) return 'tablet'
  return 'desktop'
}

const utmParams = (): UTMParams => {
  const p = new URLSearchParams(window.location.search)
  return {
    source: p.get('utm_source') ?? '',
    medium: p.get('utm_medium') ?? '',
    campaign: p.get('utm_campaign') ?? '',
    term: p.get('utm_term') ?? '',
    content: p.get('utm_content') ?? '',
  }
}

const nzDate = (iso: string) =>
  new Date(iso).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', dateStyle: 'medium', timeStyle: 'short' })

const buildParams = (
  identity: VisitorIdentity,
  landing: { referrer: string; pageUrl: string; utm: UTMParams },
  trigger: string
) => {
  const ua = navigator.userAgent
  const engagement = engagementSummary()
  return {
    visitor_is_new: identity.visits === 1 ? 'yes' : 'no',
    visitor_id: identity.id.slice(0, 8),
    visit_number: String(identity.visits),
    first_seen: nzDate(identity.firstSeen),
    engagement_summary: engagement.headline,
    time_on_site: engagement.timeOnSite,
    max_scroll: engagement.maxScroll,
    sections_viewed: engagement.sections,
    projects_viewed: engagement.projectsSeen,
    projects_opened: engagement.projectsOpened,
    links_clicked: engagement.links,
    send_trigger: trigger,

    visit_timestamp: new Date().toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland' }),
    visitor_browser: parseBrowser(ua),
    visitor_os: parseOS(ua),
    visitor_device_type: deviceType(),
    visitor_screen_resolution: `${screen.width}x${screen.height}`,
    visitor_viewport_size: `${window.innerWidth}x${window.innerHeight}`,
    visitor_referrer: landing.referrer,
    visitor_utm_source: landing.utm.source,
    visitor_utm_medium: landing.utm.medium,
    visitor_utm_campaign: landing.utm.campaign,
    visitor_utm_term: landing.utm.term,
    visitor_utm_content: landing.utm.content,
    visitor_language: navigator.language,
    visitor_connection_type:
      (navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType ?? 'unknown',
    visitor_page_url: landing.pageUrl,
  }
}

let started = false

export const startVisitorTracking = () => {
  if (started || typeof window === 'undefined') return
  started = true

  applyOwnerFlag()

  if (!ENABLE_VISITOR_TRACKING) return log('disabled by ENABLE_VISITOR_TRACKING')
  if (storage.get(OWNER_KEY) === '1') return log('owner browser: not notifying')
  if (isAutomated()) return log('automated browser: not notifying')

  storage.remove(LEGACY_KEY)
  const identity = touchIdentity()
  const notified = (value: VisitorIdentity) =>
    value.lastNotified && Date.now() - Date.parse(value.lastNotified) < NOTIFY_INTERVAL_MS
  if (notified(identity)) return log('already notified in the last 24h')

  startEngagement()
  // Keep campaign attribution, but don't forward arbitrary query parameters.
  const landing = {
    referrer: document.referrer ? new URL(document.referrer).origin : 'Direct',
    pageUrl: location.origin + location.pathname,
    utm: utmParams(),
  }
  let sent = false
  const send = async (trigger: string) => {
    if (sent) return
    sent = true
    // A second tab may have sent or opted out since this page opened.
    const current = readIdentity() ?? identity
    if (storage.get(OWNER_KEY) === '1' || current.id !== identity.id || notified(current)) return
    const claimedAt = new Date().toISOString()
    storage.set(IDENTITY_KEY, JSON.stringify({ ...current, lastNotified: claimedAt }))

    const body = buildParams(current, landing, trigger)
    log('sending report', trigger)
    try {
      // keepalive lets the request finish after the tab closes
      const response = await fetch('/api/visit', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) throw new Error('Delivery returned ' + response.status)
      log('delivery responded', response.status)
    } catch (error) {
      // Permit another page load to retry without undoing a newer tab's claim.
      const latest = readIdentity()
      if (latest?.id === current.id && latest.lastNotified === claimedAt) {
        storage.set(IDENTITY_KEY, JSON.stringify({ ...latest, lastNotified: null }))
      }
      log('send failed', error)
    }
  }

  const onHidden = () => {
    if (document.visibilityState === 'hidden') void send('left the page')
  }
  document.addEventListener('visibilitychange', onHidden)
  window.addEventListener('pagehide', () => void send('closed the page'))
  const timer = window.setInterval(() => {
    if (visibleSeconds() >= SEND_AFTER_VISIBLE_S) {
      window.clearInterval(timer)
      void send(`still browsing after ${SEND_AFTER_VISIBLE_S}s`)
    }
  }, 5000)
  log('tracking enabled')
}

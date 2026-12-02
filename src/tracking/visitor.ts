/**
 * Unique-visitor notifications via EmailJS.
 *
 * - One email per browser per day: "New visitor" on the first visit, "Returning visitor"
 *   (with visit count and first-seen date) when someone comes back on a later day.
 * - The email is sent when the visitor leaves (tab hidden / page closed) or after
 *   60 seconds on the page, whichever comes first, so it can say what they looked at.
 * - Your own browser can opt out once with ?owner=on (undo with ?owner=off).
 * - Headless browsers and known crawlers are ignored.
 *
 * Delivery: when the container has SMTP configured, docker-entrypoint.sh sets VISITOR_API and the
 * report goes to the site's own /api/visit endpoint (server/server.mjs), which looks up the location
 * and emails it: no EmailJS monthly cap, and same-origin requests are rarely blocked. Otherwise it is
 * sent through EmailJS as before; every template parameter the previous version sent is still sent.
 * Parameters are listed in docs/visitor-notifications.md.
 */
import {
  DEBUG_VISITOR_TRACKING as DEBUG,
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
  ENABLE_VISITOR_TRACKING,
  VISITOR_API,
} from '../config/env'
import { getGeolocation } from '../services/ipGeolocationService'
import type { UTMParams, VisitorGeolocation, VisitorIdentity } from '../types/visitor.types'
import { engagementSummary, startEngagement, visibleSeconds } from './engagement'

const IDENTITY_KEY = 'ws.visitor'
const OWNER_KEY = 'ws.owner'
const LEGACY_KEY = 'visitor_notification_sent'
const SESSION_GAP_MS = 30 * 60 * 1000
const NOTIFY_INTERVAL_MS = 24 * 60 * 60 * 1000
const SEND_AFTER_VISIBLE_S = 60
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'
const UNKNOWN_GEO: VisitorGeolocation = {
  ip: 'unknown',
  city: 'Unknown',
  region: 'Unknown',
  country: 'Unknown',
  countryName: 'Unknown',
  latitude: 0,
  longitude: 0,
  timezone: 'Unknown',
  isp: 'Unknown',
  source: 'none',
}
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

/** Reads ?owner=on / ?owner=off, then strips it from the address bar. */
const applyOwnerFlag = () => {
  const url = new URL(window.location.href)
  const flag = url.searchParams.get('owner')
  if (flag === null) return
  if (flag === 'off') storage.remove(OWNER_KEY)
  else storage.set(OWNER_KEY, '1')
  url.searchParams.delete('owner')
  window.history.replaceState(null, '', url.toString())
  console.info(`Visitor notifications ${flag === 'off' ? 're-enabled' : 'disabled'} for this browser.`)
}

const isAutomated = () =>
  navigator.webdriver === true ||
  BOT_PATTERN.test(navigator.userAgent) ||
  (document as Document & { prerendering?: boolean }).prerendering === true

/** Loads or creates this browser's identity and counts a new visit after a 30-minute gap. */
const touchIdentity = (): { identity: VisitorIdentity; isNew: boolean } => {
  const now = new Date()
  let identity: VisitorIdentity | null = null
  try {
    identity = JSON.parse(storage.get(IDENTITY_KEY) ?? 'null')
  } catch {
    identity = null
  }

  if (!identity?.id) {
    identity = { id: randomId(), firstSeen: now.toISOString(), lastSeen: now.toISOString(), visits: 1, lastNotified: null }
    storage.set(IDENTITY_KEY, JSON.stringify(identity))
    return { identity, isNew: true }
  }

  if (now.getTime() - new Date(identity.lastSeen).getTime() > SESSION_GAP_MS) identity.visits += 1
  identity.lastSeen = now.toISOString()
  storage.set(IDENTITY_KEY, JSON.stringify(identity))
  return { identity, isNew: false }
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

const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`
}

const nzDate = (iso: string) =>
  new Date(iso).toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', dateStyle: 'medium', timeStyle: 'short' })

const buildParams = (
  identity: VisitorIdentity,
  isNew: boolean,
  geo: VisitorGeolocation,
  landing: { referrer: string; pageUrl: string; utm: UTMParams },
  trigger: string
) => {
  const ua = navigator.userAgent
  const engagement = engagementSummary()
  const status = isNew ? 'New visitor' : `Returning visitor · ${ordinal(identity.visits)} visit`
  const place = [geo.city, geo.country].filter((v) => v && v !== 'Unknown').join(', ') || 'unknown location'
  const network = geo.isp !== 'Unknown' ? ` · ${geo.isp}` : ''

  return {
    // New in this version
    email_subject: `${status} · ${place}${network}`,
    visitor_status: status,
    visitor_is_new: isNew ? 'yes' : 'no',
    visitor_id: identity.id.slice(0, 8),
    visit_number: String(identity.visits),
    first_seen: nzDate(identity.firstSeen),
    visitor_country_name: geo.countryName,
    visitor_org: geo.isp,
    visitor_company: geo.isp,
    geo_source: geo.source,
    engagement_summary: engagement.headline,
    time_on_site: engagement.timeOnSite,
    max_scroll: engagement.maxScroll,
    sections_viewed: engagement.sections,
    projects_viewed: engagement.projectsSeen,
    projects_opened: engagement.projectsOpened,
    links_clicked: engagement.links,
    send_trigger: trigger,

    // Sent by the previous version; kept so the current template still renders
    visitor_ip: geo.ip,
    visitor_city: geo.city,
    visitor_region: geo.region,
    visitor_country: geo.country,
    visitor_timezone: geo.timezone,
    visitor_isp: geo.isp,
    visit_timestamp: new Date().toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland' }),
    visitor_user_agent: ua,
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
  startEngagement()

  if (!ENABLE_VISITOR_TRACKING) return log('disabled by ENABLE_VISITOR_TRACKING')
  const serverMode = Boolean(VISITOR_API)
  if (!serverMode && (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY)) {
    return log('EmailJS configuration missing')
  }
  if (storage.get(OWNER_KEY) === '1') return log('owner browser: not notifying')
  if (isAutomated()) return log('automated browser: not notifying')

  storage.remove(LEGACY_KEY)
  const { identity, isNew } = touchIdentity()
  const last = identity.lastNotified ? new Date(identity.lastNotified).getTime() : 0
  if (!isNew && Date.now() - last < NOTIFY_INTERVAL_MS) return log('already notified in the last 24h', identity)

  // Capture landing details now: the URL can change (hash links) before we send.
  const landing = { referrer: document.referrer || 'Direct', pageUrl: window.location.href, utm: utmParams() }
  // In server mode the server looks up the location from the request, so the browser makes no third-party call.
  const geoPromise: Promise<VisitorGeolocation | null> = serverMode ? Promise.resolve(null) : getGeolocation(DEBUG)
  let geo: VisitorGeolocation | null = null
  void geoPromise.then((g) => (geo = g))

  let sent = false
  const send = async (trigger: string) => {
    if (sent) return
    sent = true
    // Claim the slot first so a second tab cannot send a duplicate.
    identity.lastNotified = new Date().toISOString()
    storage.set(IDENTITY_KEY, JSON.stringify(identity))

    const location = serverMode
      ? null
      : geo ?? (await Promise.race([geoPromise, new Promise<null>((r) => setTimeout(() => r(null), 1500))]))
    const params = buildParams(identity, isNew, location ?? UNKNOWN_GEO, landing, trigger)
    const url = serverMode ? VISITOR_API : EMAILJS_ENDPOINT
    const body = serverMode
      ? params
      : { service_id: EMAILJS_SERVICE_ID, template_id: EMAILJS_TEMPLATE_ID, user_id: EMAILJS_PUBLIC_KEY, template_params: params }
    log('sending', url, params)
    try {
      // keepalive lets the request finish after the tab closes
      const response = await fetch(url, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      log('delivery responded', response.status)
    } catch (error) {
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
  log('tracking', { identity, isNew })
}

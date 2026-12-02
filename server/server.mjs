// Runtime server for the portfolio container. Replaces `serve`:
//  - serves the built site from dist/ (single-page fallback to index.html)
//  - POST /api/visit: emails the owner about a visitor over SMTP (no EmailJS monthly cap)
//  - GET /healthz: liveness for the container health check
//
// The visit endpoint is only active when SMTP_HOST, SMTP_USER and SMTP_PASS are set. Without
// them it answers 404 and the browser keeps using EmailJS (see docker-entrypoint.sh).
import crypto from 'node:crypto'
import http from 'node:http'
import path from 'node:path'
import nodemailer from 'nodemailer'
import handler from 'serve-handler'

const env = process.env
const PORT = Number(env.PORT || 3000)
const STATIC_DIR = env.STATIC_DIR || path.resolve(import.meta.dirname, '..', 'dist')
const MAX_BODY_BYTES = 16 * 1024
const PER_IP_PER_HOUR = Number(env.NOTIFY_PER_IP_PER_HOUR || 4)
const DAILY_LIMIT = Number(env.NOTIFY_DAILY_LIMIT || 250)
const GEO_TIMEOUT_MS = 4000

const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)
const smtpPort = Number(env.SMTP_PORT || 465)
const mailer = smtpReady
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: smtpPort,
      secure: env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : smtpPort === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null
const notifyTo = env.NOTIFY_TO || env.SMTP_USER
const notifyFrom = env.NOTIFY_FROM || `Portfolio visitors <${env.SMTP_USER}>`

// Fields the browser may send. Anything else is dropped; location comes from the server.
const CLIENT_FIELDS = [
  'visitor_status', 'visitor_is_new', 'visitor_id', 'visit_number', 'first_seen',
  'engagement_summary', 'time_on_site', 'max_scroll', 'sections_viewed', 'projects_viewed',
  'projects_opened', 'links_clicked', 'send_trigger', 'visit_timestamp', 'visitor_browser',
  'visitor_os', 'visitor_device_type', 'visitor_screen_resolution', 'visitor_viewport_size',
  'visitor_referrer', 'visitor_utm_source', 'visitor_utm_medium', 'visitor_utm_campaign',
  'visitor_utm_term', 'visitor_utm_content', 'visitor_language', 'visitor_connection_type',
  'visitor_page_url',
]

// ---------------------------------------------------------------- limits and dedupe

const perIp = new Map() // ip -> { count, windowStart }
let day = ''
let sentToday = 0
const seenToday = new Set() // hash(ip, user agent, day): one email per visitor per day

const rollDay = () => {
  const today = new Date().toISOString().slice(0, 10)
  if (today !== day) {
    day = today
    sentToday = 0
    seenToday.clear()
    perIp.clear()
  }
}

const allowIp = (ip) => {
  const now = Date.now()
  const entry = perIp.get(ip)
  if (!entry || now - entry.windowStart > 3600_000) {
    perIp.set(ip, { count: 1, windowStart: now })
    return true
  }
  entry.count += 1
  return entry.count <= PER_IP_PER_HOUR
}

// ---------------------------------------------------------------- helpers

/** NGINX sets X-Real-IP, or appends the real address as the last X-Forwarded-For entry. */
const clientIp = (req) => {
  const real = req.headers['x-real-ip']
  if (typeof real === 'string' && real.trim()) return real.trim()
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',').pop().trim()
  return (req.socket.remoteAddress || '').replace(/^::ffff:/, '')
}

const isPrivateIp = (ip) =>
  !ip ||
  /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|fc|fd|fe80)/i.test(ip)

const clean = (value, max = 400) =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max)

const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    const onData = (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        // Stop collecting but keep draining, so the client still gets a 413 reply.
        req.off('data', onData)
        req.resume()
        reject(Object.assign(new Error('body too large'), { status: 413 }))
        return
      }
      chunks.push(chunk)
    }
    req.on('data', onData)
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })

const fetchJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(GEO_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

const geolocate = async (ip) => {
  const unknown = { city: 'Unknown', region: 'Unknown', country: 'Unknown', countryName: 'Unknown', timezone: 'Unknown', isp: 'Unknown', source: 'none' }
  if (isPrivateIp(ip)) return { ...unknown, source: 'private address' }
  try {
    const d = await fetchJson(`https://ipapi.co/${encodeURIComponent(ip)}/json/`)
    if (!d.error) {
      return { city: d.city || 'Unknown', region: d.region || 'Unknown', country: d.country_code || 'Unknown', countryName: d.country_name || 'Unknown', timezone: d.timezone || 'Unknown', isp: d.org || 'Unknown', source: 'ipapi.co' }
    }
  } catch {
    /* fall through to the next provider */
  }
  try {
    const d = await fetchJson(`https://get.geojs.io/v1/ip/geo/${encodeURIComponent(ip)}.json`)
    return { city: d.city || 'Unknown', region: d.region || 'Unknown', country: d.country_code || 'Unknown', countryName: d.country || 'Unknown', timezone: d.timezone || 'Unknown', isp: d.organization_name || 'Unknown', source: 'geojs.io' }
  } catch {
    return unknown
  }
}

// ---------------------------------------------------------------- email

const buildEmail = (v, geo, ip, userAgent) => {
  const place = [geo.city, geo.country].filter((x) => x && x !== 'Unknown').join(', ') || 'unknown location'
  const network = geo.isp && geo.isp !== 'Unknown' ? ` · ${geo.isp}` : ''
  const subject = clean(`${v.visitor_status || 'Visitor'} · ${place}${network}`, 200)
  const rows = [
    ['Case studies opened', v.projects_opened],
    ['Projects scrolled past', v.projects_viewed],
    ['Sections', v.sections_viewed],
    ['Links clicked', v.links_clicked],
    ['Came from', [v.visitor_referrer, v.visitor_utm_source, v.visitor_utm_medium, v.visitor_utm_campaign].filter(Boolean).join(' · ')],
    ['Visit', `#${v.visit_number || '1'} · first seen ${v.first_seen || 'now'}`],
    ['Device', `${v.visitor_device_type} · ${v.visitor_browser} on ${v.visitor_os} · ${v.visitor_screen_resolution} (viewport ${v.visitor_viewport_size})`],
    ['Language · connection', `${v.visitor_language} · ${v.visitor_connection_type}`],
    ['Region · time zone', `${geo.region} · ${geo.timezone}`],
    ['IP', `${ip} (${geo.source})`],
    ['Landing page', v.visitor_page_url],
    ['Time', v.visit_timestamp],
  ]
  const text = [
    subject,
    v.engagement_summary,
    '',
    ...rows.map(([k, val]) => `${k}: ${val || '—'}`),
    '',
    `User agent: ${userAgent}`,
    `Sent because the visitor ${v.send_trigger || 'visited'}.`,
  ].join('\n')
  const html = `<div style="font-family:Arial,sans-serif;background:#0b0b0e;color:#e9e9ec;padding:24px">
  <p style="color:#ffb400;font-size:12px;letter-spacing:2px;margin:0">${escapeHtml(String(v.visitor_status || 'Visitor').toUpperCase())}</p>
  <h2 style="margin:6px 0 4px">${escapeHtml(geo.city)}, ${escapeHtml(geo.countryName)}</h2>
  <p style="color:#a3a3ad;margin:0 0 18px">${escapeHtml(geo.isp)}</p>
  <p style="font-size:16px;margin:0 0 10px"><b>${escapeHtml(v.engagement_summary || '')}</b></p>
  <table style="font-size:13px;color:#c9c9cf;border-collapse:collapse">
    ${rows.map(([k, val]) => `<tr><td style="padding:3px 14px 3px 0;color:#77777f;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td>${escapeHtml(val || '—')}</td></tr>`).join('\n    ')}
  </table>
  <p style="color:#55555c;font-size:11px;margin-top:18px">${escapeHtml(userAgent)}<br>Sent because the visitor ${escapeHtml(v.send_trigger || 'visited')}.</p>
</div>`
  return { subject, text, html }
}

// ---------------------------------------------------------------- routes

const handleVisit = async (req, res) => {
  if (!mailer) {
    res.writeHead(404).end()
    return
  }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    res.writeHead(415).end()
    return
  }
  let payload
  try {
    payload = JSON.parse(await readBody(req))
  } catch (error) {
    res.writeHead(error.status || 400, { Connection: 'close' }).end()
    return
  }
  // Answer at once; the browser is usually leaving the page.
  res.writeHead(204).end()

  rollDay()
  const ip = clientIp(req)
  const userAgent = clean(req.headers['user-agent'], 400)
  const key = crypto.createHash('sha256').update(`${ip}|${userAgent}|${day}`).digest('hex')
  if (seenToday.has(key)) return
  if (!allowIp(ip) || sentToday >= DAILY_LIMIT) {
    console.warn(`[visit] limit reached (ip ${ip}, ${sentToday} sent today)`)
    return
  }
  seenToday.add(key)
  sentToday += 1

  const visit = Object.fromEntries(CLIENT_FIELDS.map((field) => [field, clean(payload?.[field])]))
  // Build the status (it leads the subject line) from structured values, never from free text.
  const visitNumber = Math.max(1, Math.min(9999, Number.parseInt(visit.visit_number, 10) || 1))
  visit.visit_number = String(visitNumber)
  visit.visitor_status = visit.visitor_is_new === 'yes' || visitNumber === 1 ? 'New visitor' : `Returning visitor · ${ordinal(visitNumber)} visit`
  try {
    const geo = await geolocate(ip)
    const { subject, text, html } = buildEmail(visit, geo, ip, userAgent)
    await mailer.sendMail({ from: notifyFrom, to: notifyTo, subject, text, html })
    console.log(`[visit] emailed: ${subject}`)
  } catch (error) {
    console.error('[visit] send failed:', error.message)
  }
}

const staticConfig = {
  public: STATIC_DIR,
  rewrites: [{ source: '**', destination: '/index.html' }],
  headers: [
    {
      source: '**',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
    // Webpack output carries a content hash in the name, so it can be cached forever.
    { source: '*.*.js', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: 'assets/**', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '@(index.html|config.js)', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  ],
}

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0]
  if (url === '/api/visit' && req.method === 'POST') {
    handleVisit(req, res).catch((error) => {
      console.error('[visit] error:', error.message)
      if (!res.headersSent) res.writeHead(500).end()
    })
    return
  }
  if (url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok')
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  handler(req, res, staticConfig).catch((error) => {
    console.error('[static] error:', error.message)
    if (!res.headersSent) res.writeHead(500).end()
  })
})

server.listen(PORT, () => {
  console.log(`Portfolio serving ${STATIC_DIR} on :${PORT}`)
  console.log(smtpReady ? `Visitor emails: SMTP via ${env.SMTP_HOST} to ${notifyTo}` : 'Visitor emails: SMTP not configured, browser uses EmailJS')
})

const shutdown = () => server.close(() => process.exit(0))
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

// Portfolio runtime. Only the allowlisted public configuration is sent to the browser.
import { deliverContact } from './contact.mjs'
import crypto from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { parseEnv } from 'node:util'
import nodemailer from 'nodemailer'
import handler from 'serve-handler'

const env = process.env
const PORT = Number(env.PORT || 3000)
const STATIC_DIR = env.STATIC_DIR || path.resolve(import.meta.dirname, '..', 'dist')
const MAX_BODY_BYTES = 16 * 1024
const PER_IP_PER_HOUR = Number(env.NOTIFY_PER_IP_PER_HOUR || 4)
const DAILY_LIMIT = Number(env.NOTIFY_DAILY_LIMIT || 250)
const GEO_TIMEOUT_MS = 4000

const missingSmtp = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].filter(key => !env[key]?.trim())
const missingCaptcha = ['RECAPTCHA_SITE_KEY', 'RECAPTCHA_SECRET_KEY'].filter(key => !env[key]?.trim())
const smtpReady = missingSmtp.length === 0
const smtpPort = Number(env.SMTP_PORT || 465)
const mailer = smtpReady
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: smtpPort,
      secure: env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : smtpPort === 465,
      requireTLS: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null
const notifyTo = env.NOTIFY_TO || env.SMTP_USER
const notifyFrom = env.NOTIFY_FROM || `Portfolio <${env.SMTP_USER}>`

const enabled = value => /^(true|1|on|yes)$/i.test(value?.trim() || '')
const contactReady = Boolean(mailer && !missingCaptcha.length)
const visitorsEnabled = Boolean(mailer && enabled(env.ENABLE_VISITOR_TRACKING))
const publicConfig = {
  RECAPTCHA_SITE_KEY: contactReady ? env.RECAPTCHA_SITE_KEY : '',
  ENABLE_VISITOR_TRACKING: visitorsEnabled,
  DEBUG_VISITOR_TRACKING: enabled(env.DEBUG_VISITOR_TRACKING),
}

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

const contactAttempts = new Map()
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
    contactAttempts.clear()
  }
}

const allowIp = (counts, ip, limit) => {
  const now = Date.now()
  const entry = counts.get(ip)
  if (!entry || now - entry.windowStart > 3600_000) {
    counts.set(ip, { count: 1, windowStart: now })
    return true
  }
  entry.count += 1
  return entry.count <= limit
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
    ['Visitor ID', v.visitor_id],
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
  <p style="color:#99b4ff;font-size:12px;letter-spacing:2px;margin:0">${escapeHtml(String(v.visitor_status || 'Visitor').toUpperCase())}</p>
  <h2 style="margin:6px 0 4px">${escapeHtml(geo.city)}, ${escapeHtml(geo.countryName)}</h2>
  <p style="color:#a3a3ad;margin:0 0 18px">${escapeHtml(geo.isp)}</p>
  <p style="font-size:16px;margin:0 0 10px"><b>${escapeHtml(v.engagement_summary || '')}</b></p>
  <table style="font-size:13px;color:#c9c9cf;border-collapse:collapse">
    ${rows.map(([k, val]) => `<tr><td style="padding:3px 14px 3px 0;color:#a8acb9;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td>${escapeHtml(val || '—')}</td></tr>`).join('\n    ')}
  </table>
  <p style="color:#959eb5;font-size:11px;margin-top:18px">${escapeHtml(userAgent)}<br>Sent because the visitor ${escapeHtml(v.send_trigger || 'visited')}.</p>
</div>`
  return { subject, text, html }
}

// ---------------------------------------------------------------- routes

const handleMail = async (req, res, contact) => {
  if (contact ? !contactReady : !visitorsEnabled) {
    res.writeHead(contact ? 503 : 404).end()
    return
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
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
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.writeHead(400).end()
  }

  rollDay()
  const ip = clientIp(req)
  if (contact) {
    if (!allowIp(contactAttempts, ip, 10)) return res.writeHead(429).end()
    const status = await deliverContact(payload, {
      secret: env.RECAPTCHA_SECRET_KEY,
      from: notifyFrom,
      to: env.CONTACT_TO || notifyTo,
      mailer,
    })
    return res.writeHead(status).end()
  }

  if (!payload.visitor_id || !payload.visit_number) return res.writeHead(400).end()
  const userAgent = clean(req.headers['user-agent'], 400)
  const key = crypto.createHash('sha256').update(`${ip}|${userAgent}|${day}`).digest('hex')
  if (seenToday.has(key)) return res.writeHead(204).end()
  if (!allowIp(perIp, ip, PER_IP_PER_HOUR) || sentToday >= DAILY_LIMIT) {
    console.warn(`[visit] limit reached (ip ${ip}, ${sentToday} sent today)`)
    return res.writeHead(429).end()
  }
  const sendDay = day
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
    res.writeHead(204).end()
    console.log(`[visit] emailed: ${subject}`)
  } catch (error) {
    // Count the attempt against the abuse limits, but allow a later visit to retry.
    if (day === sendDay) seenToday.delete(key)
    res.writeHead(502).end()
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

// Shared with Webpack so hot reload uses the same verification and SMTP flow.
export const runtimeRoutes = (req, res, next) => {
  const url = (req.url || '/').split('?')[0]
  if (url === '/config.js' && (req.method === 'GET' || req.method === 'HEAD')) {
    res.writeHead(200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    }).end(`window.__ENV = ${JSON.stringify(publicConfig)};\n`)
    return
  }
  if ((url === '/api/visit' || url === '/api/contact') && req.method === 'POST') {
    handleMail(req, res, url === '/api/contact').catch((error) => {
      console.error('[mail] error:', error.message)
      if (!res.headersSent) res.writeHead(500).end()
    })
    return
  }
  if (url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok')
    return
  }
  next()
}

const serveStatic = (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  handler(req, res, staticConfig).catch((error) => {
    console.error('[static] error:', error.message)
    if (!res.headersSent) res.writeHead(500).end()
  })
}

export const server = http.createServer((req, res) => {
  runtimeRoutes(req, res, () => serveStatic(req, res))
})

// Report setting names only. Never log raw lines, credential values or SMTP replies.
const smtpWarnings = () => {
  const issues = []
  if (process.execArgv.includes('--env-file-if-exists=.env') && existsSync('.env')) {
    const source = readFileSync('.env', 'utf8')
    const file = parseEnv(source)
    const seen = new Set()
    for (const [, key, raw] of source.matchAll(/^[ \t]*(?:export[ \t]+)?(SMTP_HOST|SMTP_PORT|SMTP_SECURE|SMTP_USER|SMTP_PASS)[ \t]*=[ \t]*(.*)$/gm)) {
      if (seen.has(key)) issues.push(`${key} appears more than once in .env.`)
      seen.add(key)
      if (key === 'SMTP_PASS' && !/^['"`]/.test(raw) && /(?:^|\S)#/.test(raw)) {
        issues.push('Node treats an unquoted # in SMTP_PASS as a comment. Quote the full password in .env.')
      }
    }
    for (const key of seen) {
      if (file[key] !== env[key]) issues.push(`${key} differs from .env. Check for an exported shell variable.`)
    }
  }
  for (const key of ['SMTP_USER', 'SMTP_PASS']) {
    const value = env[key]
    if (value && (value !== value.trim() || /[\r\n]/.test(value))) {
      issues.push(`Check ${key} for unintended whitespace or line breaks.`)
    }
    if (/^[“‘]|[”’]$/.test(value || '')) issues.push(`Check ${key} for curly quotes. Use straight quotes in .env.`)
  }
  return issues
}

const checkMail = async (offline) => {
  const warnings = smtpWarnings()
  for (const warning of warnings) console.warn(warning)
  const missing = [...missingSmtp, ...missingCaptcha]
  if (missing.length) {
    console.error('Missing contact settings:', missing.join(', '))
    process.exitCode = 1
  }
  if (offline) {
    if (warnings.length) process.exitCode = 1
    if (!warnings.length && !missing.length) console.log('No obvious mail configuration issues found.')
    console.log('Offline check only. No connection or login attempted.')
    return
  }
  if (!mailer) return
  try {
    await mailer.verify()
    console.log('SMTP connection and login succeeded. No message was sent.')
    if (contactReady) console.log('Both reCAPTCHA keys are present. Test verification and delivery in the contact form.')
  } catch (error) {
    console.error('SMTP check failed:', error.code || 'unknown error', error.responseCode || '')
    if (error.responseCode === 535) {
      console.error('The SMTP server rejected the login. Check the outgoing account username and password, and whether the provider requires an app password or SMTP access to be enabled.')
    }
    process.exitCode = 1
  }
}

if (import.meta.main && process.argv.includes('--check-mail')) {
  checkMail(process.argv.includes('--offline'))
} else if (import.meta.main) {
  server.listen(PORT, () => {
    console.log(`Portfolio serving ${STATIC_DIR} on :${PORT}`)
    console.log(`SMTP configured: ${smtpReady}. Visitor reports: ${visitorsEnabled}. Contact form: ${contactReady}.`)
  })

  const shutdown = () => server.close(() => process.exit(0))
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

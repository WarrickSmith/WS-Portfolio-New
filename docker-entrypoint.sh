#!/bin/sh
set -eu

CONFIG_PATH="/app/dist/config.js"

mkdir -p "$(dirname "$CONFIG_PATH")"

node <<'NODE' > "$CONFIG_PATH"
const allowedKeys = [
  'EMAILJS_SERVICE_ID',
  'EMAILJS_TEMPLATE_ID',
  'EMAILJS_CONTACT_TEMPLATE_ID',
  'EMAILJS_PUBLIC_KEY',
  'RECAPTCHA_SITE_KEY',
  'DEBUG_VISITOR_TRACKING',
  'API_URL',
  'ENABLE_VISITOR_TRACKING',
]

const config = Object.fromEntries(
  allowedKeys.map((key) => [key, process.env[key] ?? ''])
)

// Visitor emails go through the container's own SMTP endpoint when it is configured,
// otherwise the browser falls back to EmailJS. SMTP credentials never reach the browser.
const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
config.VISITOR_API = smtpReady ? '/api/visit' : ''

process.stdout.write(`window.__ENV = ${JSON.stringify(config, null, 2)};\n`)
NODE

exec node /app/server/server.mjs

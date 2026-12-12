// Run with Node's built-in test runner. Neither SMTP nor Google is contacted.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import nodemailer from 'nodemailer'

test('offline mail checks catch parsing and override issues without exposing values', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'portfolio-mail-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const check = (passwordLine, env = {}) => {
    writeFileSync(join(cwd, '.env'), [
      'SMTP_HOST=mail.example.invalid', 'SMTP_USER=user@example.invalid',
      'RECAPTCHA_SITE_KEY=sample-public', 'RECAPTCHA_SECRET_KEY=sample-secret',
      'SMTP_PASS=' + passwordLine,
    ].join('\n'))
    const result = spawnSync(process.execPath, [
      '--env-file-if-exists=.env', join(import.meta.dirname, 'server.mjs'), '--check-mail', '--offline',
    ], { cwd, env, encoding: 'utf8', timeout: 5000 })
    const output = result.stdout + result.stderr
    assert.doesNotMatch(output, /sample|example\.invalid|override-value/)
    assert.match(output, /No connection or login attempted/)
    return { status: result.status, output }
  }
  assert.equal(check("'sample#password'").status, 0)
  const hash = check('sample#password')
  assert.equal(hash.status, 1)
  assert.match(hash.output, /unquoted #/)
  assert.match(check('sample\nSMTP_PASS=sample2').output, /more than once/)
  assert.match(check('sample', { SMTP_PASS: 'override-value' }).output, /differs from .env/)
  assert.match(check('“sample”').output, /curly quotes/)
  assert.match(check("' sample '").output, /whitespace/)
})

test('an incomplete mail configuration never offers or accepts delivery', async t => {
  const env = { ...process.env }
  t.after(() => { process.env = env })
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.example.invalid', SMTP_USER: 'test@example.invalid', SMTP_PASS: 'test-password',
    RECAPTCHA_SITE_KEY: 'test-public', RECAPTCHA_SECRET_KEY: 'test-secret',
  })
  for (const key of ['SMTP_PASS', 'RECAPTCHA_SECRET_KEY', 'RECAPTCHA_SITE_KEY']) {
    const original = process.env[key]
    delete process.env[key]
    const { server } = await import('./server.mjs?missing=' + key)
    process.env[key] = original
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    t.after(() => server.close())
    const base = 'http://127.0.0.1:' + server.address().port
    const config = await (await fetch(base + '/config.js')).text()
    assert.match(config, /"RECAPTCHA_SITE_KEY":""/)
    assert.doesNotMatch(config, /test-secret|test-password|test-public/)
    assert.equal((await fetch(base + '/api/contact', { method: 'POST' })).status, 503)
  }
})

test('portfolio mail endpoints', async t => {
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.example.invalid',
    SMTP_USER: 'sender@example.invalid',
    SMTP_PASS: 'test-password',
    CONTACT_TO: 'contact@example.invalid',
    NOTIFY_TO: 'visits@example.invalid',
    NOTIFY_PER_IP_PER_HOUR: '3',
    NOTIFY_DAILY_LIMIT: '5',
    ENABLE_VISITOR_TRACKING: 'true',
    RECAPTCHA_SITE_KEY: 'test-public',
    RECAPTCHA_SECRET_KEY: 'test-secret',
  })

  const messages = []
  let fail = false
  t.mock.method(nodemailer, 'createTransport', () => ({
    async sendMail(message) {
      if (fail) throw new Error('Simulated mail failure')
      messages.push(message)
    },
  }))
  const request = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://www.google.com/recaptcha/api/siteverify')
    assert.equal(options.body.get('secret'), 'test-secret')
    return Response.json({ success: options.body.get('response') === 'valid' })
  })
  const { server } = await import('./server.mjs')
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const post = async (endpoint, payload, agent = 'test') => {
    const response = await request(base + '/api/' + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': agent },
      body: JSON.stringify(payload),
    })
    return response.status
  }

  const config = await (await request(base + '/config.js')).text()
  assert.match(config, /test-public/)
  assert.doesNotMatch(config, /test-secret|test-password|example.invalid/)
  const enquiry = {
    user_name: 'Test Visitor', user_email: 'test@example.invalid', message: 'Test enquiry',
    captchaToken: 'valid', to: 'ignored@example.invalid',
  }
  assert.equal(await post('contact', { ...enquiry, user_email: 'bad\naddress' }), 400)
  assert.equal(await post('contact', { ...enquiry, message: ' ' }), 400)
  assert.equal(await post('contact', { ...enquiry, captchaToken: 'invalid' }), 403)
  assert.equal(await post('contact', { ...enquiry, message: 'x'.repeat(17000) }), 413)
  assert.equal(messages.length, 0)
  assert.equal(await post('contact', enquiry), 204)
  assert.equal(messages[0].to, process.env.CONTACT_TO)
  assert.equal(messages[0].subject, 'New portfolio enquiry')
  assert.equal(messages[0].replyTo.name, enquiry.user_name)
  assert.equal(messages[0].replyTo.address, enquiry.user_email)
  assert.ok(messages[0].text.includes(enquiry.message))

  const visit = { visitor_id: 'abcd1234', visit_number: '2', projects_opened: '<example>' }
  fail = true
  assert.equal(await post('visit', visit), 502)
  assert.equal(await post('contact', enquiry), 502)
  fail = false
  assert.equal(await post('visit', visit), 204)
  assert.equal(await post('visit', visit), 204)
  assert.equal(messages.length, 2)
  assert.match(messages[1].subject, /Returning visitor/)
  assert.match(messages[1].html, /&lt;example&gt;/)
  assert.equal(messages[1].to, process.env.NOTIFY_TO)
  assert.equal(await post('visit', visit, 'another browser'), 204)
  assert.equal(await post('visit', visit, 'fourth attempt'), 429)
  assert.equal(await post('contact', enquiry), 204)
})

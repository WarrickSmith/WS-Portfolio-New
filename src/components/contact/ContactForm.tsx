import { useEffect, useRef, useState, type FormEvent } from 'react'
import type ReCAPTCHA from 'react-google-recaptcha'
import { RECAPTCHA_SITE_KEY } from '../../config/env'
import Icon from '../ui/Icon'

const fields = [
  { name: 'user_name', label: 'Your name', type: 'text', autoComplete: 'name', placeholder: 'Alex Taylor', maxLength: 100 },
  { name: 'user_email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'alex@example.com', maxLength: 254 },
  { name: 'message', label: 'Message', type: 'textarea', placeholder: 'Tell me about the role or project…', maxLength: 2000 },
] as const
type Field = typeof fields[number]['name']
type Values = Record<Field, string>
const empty: Values = { user_name: '', user_email: '', message: '' }
const unavailable = 'Sending is temporarily unavailable. You can still copy my email address.'
const widgetStyle = () => ({
  theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  size: window.matchMedia('(max-width: 399px)').matches ? 'compact' : 'normal',
} as const)

function validate(name: Field, rawValue: string) {
  const value = rawValue.trim()
  if (name === 'user_name' && !value) return 'Please enter your name.'
  if (name === 'user_email' && !/^[^\s@,;<>:"\\()[\]]+@[^\s@,;<>:"\\()[\]]+\.[^\s@,;<>:"\\()[\]]+$/.test(value)) {
    return 'Please enter a valid email address.'
  }
  if (name === 'message' && !value) return 'Please add a short message.'
}

function sendError(status: number) {
  if (status === 403) return 'Verification failed. Please tick the box again.'
  if (status === 429) return 'Too many attempts. Please try again later.'
  if (status === 503) return unavailable
  return 'Your message wasn’t sent. Please verify and try again.'
}

const ContactForm = () => {
  const [values, setValues] = useState(empty)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')
  const [started, setStarted] = useState(false)
  const [Captcha, setCaptcha] = useState<typeof ReCAPTCHA>()
  const [widget, setWidget] = useState(widgetStyle)
  const [token, setToken] = useState<string | null>(null)
  const captcha = useRef<ReCAPTCHA>(null)
  const sending = phase === 'sending'

  // Keep Google's script off the landing page until someone uses the form.
  useEffect(() => {
    if (!started || !RECAPTCHA_SITE_KEY) return
    // The checkbox iframe only reads size and theme on mount.
    const adjustWidget = () => {
      setWidget(widgetStyle())
      setToken(null)
    }
    adjustWidget()
    const narrow = window.matchMedia('(max-width: 399px)')
    const observer = new MutationObserver(adjustWidget)
    narrow.addEventListener('change', adjustWidget)
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    import('react-google-recaptcha')
      .then(module => setCaptcha(() => module.default))
      .catch(() => setError(unavailable))
    return () => {
      observer.disconnect()
      narrow.removeEventListener('change', adjustWidget)
    }
  }, [started])

  const verificationFailed = () => {
    setToken(null)
    setError('Verification couldn’t load. Check your connection or copy my email address.')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token || phase !== 'idle') return

    const invalid = fields.find(({ name }) => validate(name, values[name]))
    if (invalid) {
      setTouched({ user_name: true, user_email: true, message: true })
      document.getElementById('contact-' + invalid.name)?.focus()
      return
    }

    setPhase('sending')
    setError('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({ ...values, user_email: values.user_email.trim(), captchaToken: token }),
      })
      if (response.status === 204) {
        setValues(empty)
        setTouched({})
        setStarted(false)
        setPhase('sent')
        return
      }
      setError(sendError(response.status))
    } catch {
      setError('I couldn’t confirm delivery. Check your connection and try again.')
    } finally {
      captcha.current?.reset()
      setToken(null)
    }
    setPhase('idle')
  }

  return (
    <form className="enquiry" aria-label="Send a message" onFocus={() => phase === 'idle' && setStarted(true)}
      onSubmit={submit} noValidate>
      {phase === 'sent' ? (
        <div className="sent">
          <Icon name="check" size={30} />
          <h3 role="status">Message sent</h3>
          <p>Thanks for reaching out. I’ll reply by email.</p>
          <button className="btn small" type="button" onClick={() => setPhase('idle')}>Write another message</button>
        </div>
      ) : (
        <>
          <div className="contact-fields">
            {fields.map(field => {
              const { name, label, type, maxLength, placeholder } = field
              const problem = touched[name] && validate(name, values[name])
              const id = 'contact-' + name
              const props = {
                id, name, maxLength, placeholder, required: true, disabled: sending,
                value: values[name],
                'aria-invalid': Boolean(problem),
                'aria-describedby': problem ? id + '-error' : undefined,
                onBlur: () => setTouched(current => ({ ...current, [name]: true })),
                onChange: (event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                  setStarted(true)
                  setValues({ ...values, [name]: event.currentTarget.value })
                },
              }
              return (
                <div key={name}>
                  <label htmlFor={id}>
                    {label}
                    {type === 'textarea' && <span>{values.message.length} / {maxLength}</span>}
                  </label>
                  {field.type === 'textarea'
                    ? <textarea {...props} rows={4} />
                    : <input {...props} type={field.type} autoComplete={field.autoComplete} />}
                  {problem && <p className="form-error" id={id + '-error'} role="alert">{problem}</p>}
                </div>
              )
            })}
          </div>
          <div className="contact-actions">
            {!RECAPTCHA_SITE_KEY ? (
              <p id="sending-unavailable">{unavailable}</p>
            ) : !started ? (
              <p>I’ll reply by email.</p>
            ) : Captcha ? (
              <Captcha
                key={widget.theme + widget.size}
                ref={captcha}
                sitekey={RECAPTCHA_SITE_KEY}
                {...widget}
                asyncScriptOnLoad={() => {
                  if (captcha.current?.getWidgetId() == null) verificationFailed()
                }}
                onChange={value => {
                  setToken(value)
                  if (value) setError('')
                }}
                onExpired={() => {
                  setToken(null)
                  if (!sending) setError('Verification expired. Please tick the box again.')
                }}
                onErrored={verificationFailed}
              />
            ) : <p role="status">{error ? '' : 'Loading verification…'}</p>}
            <button type="submit" className="btn primary" disabled={!token || sending}
              aria-describedby={!RECAPTCHA_SITE_KEY ? 'sending-unavailable' : undefined} aria-busy={sending}>
              {sending ? 'Sending…' : 'Send message'} <Icon name="send" size={19} />
            </button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </>
      )}
    </form>
  )
}

export default ContactForm

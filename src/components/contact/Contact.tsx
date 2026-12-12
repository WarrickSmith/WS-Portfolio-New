import { lazy, Suspense, useState } from 'react'
import { RECAPTCHA_SITE_KEY } from '../../config/env'
import { contact, profile } from '../../data/site'
import Icon from '../ui/Icon'

const ContactForm = lazy(() => import('./ContactForm'))
const configured = Boolean(RECAPTCHA_SITE_KEY)

const Contact = () => {
  const [intent, setIntent] = useState<typeof contact.intents[number]>()
  return (
    <section id="contact" data-track-section="contact" className="wrap block-section split">
      <div>
        <p className="label">Contact</p>
        <h2>Let’s talk.</h2>
        <p className="lead">Hiring an engineer or exploring a project? Tell me about the problem you’re working on.</p>
        <a className="email" href={'mailto:' + profile.email} data-track-link="email">
          {profile.email} <Icon name="arrowUpRight" size={22} />
        </a>
      </div>
      <div className="enquiry">
        <h3>What’s on your mind?</h3>
        <div className="actions">
          {contact.intents.map(item => configured ? (
            <button key={item.id} className="btn small" aria-pressed={intent === item}
              onClick={() => setIntent(item)}>{item.label}</button>
          ) : (
            <a key={item.id} className="btn small" data-track-link={'email:' + item.id}
              href={`mailto:${profile.email}?subject=${encodeURIComponent(item.label)}&body=${encodeURIComponent(item.prompt)}`}>
              {item.label} <Icon name="mail" size={16} />
            </a>
          ))}
        </div>
        {intent && (
          <Suspense fallback={<p role="status">Loading form…</p>}>
            <ContactForm prompt={intent.prompt} />
          </Suspense>
        )}
      </div>
    </section>
  )
}

export default Contact

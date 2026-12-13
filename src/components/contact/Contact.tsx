import { useEffect, useState } from 'react'
import { profile } from '../../data/site'
import Icon from '../ui/Icon'
import ContactForm from './ContactForm'

const Contact = () => {
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    // The browser can resolve a shared /#contact link before React mounts.
    if (location.hash === '#contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setFeedback('Email address copied')
    } catch {
      setFeedback('Select the address to copy it manually.')
    }
  }

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 3500)
    return () => window.clearTimeout(timer)
  }, [feedback])

  return (
    <section id="contact" data-track-section="contact" className="wrap block-section split">
      <div>
        <p className="label">Contact</p>
        <h2>Let’s talk.</h2>
        <p className="lead">Hiring an engineer or exploring a project? Tell me what you’re working on.</p>
        <div className="email">
          <Icon name="mail" size={21} />
          <span>{profile.email}</span>
          <button type="button" className="icon-button" aria-label="Copy email address" title="Copy email address"
            data-track-link="copy-email" onClick={copyAddress}>
            <Icon name="copy" />
          </button>
        </div>
        <span className="copy-feedback" role="status">{feedback}</span>
      </div>
      <ContactForm />
    </section>
  )
}

export default Contact

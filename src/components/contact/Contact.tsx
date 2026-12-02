import { useState } from 'react'
import { contact, profile } from '../../data/site'
import { cn } from '../../lib/cn'
import Icon from '../ui/Icon'
import Magnetic from '../ui/Magnetic'
import { MaskLines, Reveal } from '../ui/Reveal'
import ContactForm from './ContactForm'

const Contact = () => {
  const [intent, setIntent] = useState<string | null>(null)
  const [prefill, setPrefill] = useState<{ key: number; text: string }>()

  const choose = (id: string, prompt: string) => {
    setIntent(id)
    setPrefill({ key: Date.now(), text: prompt })
  }

  return (
    <section
      id="contact"
      data-track-section="contact"
      className="relative mx-auto max-w-[96rem] px-5 pb-24 pt-28 tablet:px-10 tablet:pb-32 tablet:pt-40"
    >
      <div className="grid gap-16 desktop:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] desktop:gap-24">
        <div>
          <Reveal y={12}>
            <p className="mb-6 flex items-center gap-3 font-mono text-label uppercase text-text-tertiary">
              <span className="text-text-accent">04</span>
              <span className="h-px w-8 bg-border-hover" />
              Contact
            </p>
          </Reveal>
          <h2 className="text-display text-text-primary">
            <MaskLines lines={['Have something', <span key="b" className="text-text-accent">to build?</span>]} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-[38ch] text-lead text-text-secondary">{contact.intro}</p>
          </Reveal>

          <Reveal delay={0.2} className="mt-10">
            <Magnetic strength={0.15}>
              <a
                href={`mailto:${profile.email}`}
                data-track-link="email"
                className="group inline-flex items-center gap-3 border-b border-border-hover pb-2 text-h2 text-text-primary transition-colors hover:border-accent-primary hover:text-text-accent"
              >
                {profile.email}
                <Icon name="arrowUpRight" size={22} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
          </Reveal>

          <Reveal delay={0.3} className="mt-12 grid max-w-md grid-cols-2 gap-6 font-mono text-label uppercase text-text-tertiary">
            <div>
              <p>Based in</p>
              <p className="mt-2 normal-case tracking-normal text-body-sm text-text-secondary">{profile.location}</p>
            </div>
            <div>
              <p>Elsewhere</p>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                data-track-link="github"
                className="mt-2 inline-flex items-center gap-1.5 normal-case tracking-normal text-body-sm text-text-secondary transition-colors hover:text-text-accent"
              >
                <Icon name="github" size={14} /> GitHub
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="rounded-[var(--radius-xl)] border border-border-subtle bg-bg-surface p-5 tablet:p-8">
          <p className="font-mono text-label uppercase text-text-tertiary">I’m getting in touch about</p>
          <div role="group" aria-label="Reason for getting in touch" className="mb-4 mt-3 flex flex-wrap gap-2">
            {contact.intents.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={intent === item.id}
                onClick={() => choose(item.id, item.prompt)}
                className={cn(
                  'rounded-full border px-4 py-2 text-body-sm transition-colors',
                  intent === item.id
                    ? 'border-accent-primary bg-accent-primary text-text-inverse'
                    : 'border-border-hover text-text-secondary hover:border-border-accent hover:text-text-primary'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <ContactForm prefill={prefill} />
        </Reveal>
      </div>
    </section>
  )
}

export default Contact

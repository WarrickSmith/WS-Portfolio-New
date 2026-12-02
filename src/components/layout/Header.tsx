import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useEffect, useState } from 'react'
import { navItems, profile } from '../../data/site'
import useLocalTime from '../../hooks/useLocalTime'
import { cn } from '../../lib/cn'
import Icon from '../ui/Icon'
import { EASE } from '../ui/Reveal'

const Header = ({ ready }: { ready: boolean }) => {
  const time = useLocalTime(profile.timeZone)
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const previous = scrollY.getPrevious() ?? 0
    setScrolled(y > 40)
    setHidden(y > 400 && y > previous && !menuOpen)
  })

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={ready ? { y: hidden ? -96 : 0, opacity: 1 } : undefined}
        transition={{ duration: 0.6, ease: EASE }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500',
          scrolled
            ? 'border-b border-border-subtle bg-bg-base/70 backdrop-blur-xl'
            : 'border-b border-transparent'
        )}
      >
        <div className="mx-auto flex h-16 max-w-[96rem] items-center justify-between gap-6 px-5 tablet:h-[4.5rem] tablet:px-10">
          <a href="#top" className="group flex items-center gap-3" aria-label={`${profile.name}, back to top`}>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-border-hover font-mono text-caption font-semibold tracking-tight text-text-primary transition-colors group-hover:border-border-accent group-hover:text-text-accent">
              WS
            </span>
            <span className="hidden font-mono text-label uppercase text-text-secondary tablet:inline">
              {profile.name}
            </span>
          </a>

          <nav aria-label="Primary" className="hidden desktop:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group flex items-baseline gap-1.5 rounded-full px-4 py-2 text-body-sm text-text-secondary transition-colors hover:text-text-primary"
                  >
                    <span className="font-mono text-[0.625rem] text-text-tertiary transition-colors group-hover:text-text-accent">
                      0{index + 1}
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-label uppercase text-text-tertiary tablet:inline">
              Auckland {time}
            </span>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              data-track-link="github"
              className="grid h-10 w-10 place-items-center rounded-full border border-border-subtle text-text-secondary transition-colors hover:border-border-accent hover:text-text-accent"
            >
              <span className="sr-only">GitHub profile</span>
              <Icon name="github" size={16} />
            </a>
            <a
              href="#contact"
              className="hidden items-center gap-2 rounded-full border border-border-subtle bg-bg-card/60 px-3.5 py-2 text-caption text-text-secondary transition-colors hover:border-border-accent hover:text-text-primary tablet:inline-flex"
            >
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-success" />
              {profile.availability}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-border-hover text-text-primary desktop:hidden"
            >
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
              <span className="relative block h-3 w-4">
                <span className={cn('absolute left-0 top-0 h-px w-4 bg-current transition-transform duration-300', menuOpen && 'translate-y-[5.5px] rotate-45')} />
                <span className={cn('absolute bottom-0 left-0 h-px w-4 bg-current transition-transform duration-300', menuOpen && '-translate-y-[5.5px] -rotate-45')} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-menu"
            key="menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-bg-surface px-5 pb-10 pt-28 desktop:hidden"
          >
            <nav aria-label="Mobile">
              <ul className="space-y-2">
                {navItems.map((item, index) => (
                  <motion.li
                    key={item.id}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.15 + index * 0.06 }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline gap-4 text-display text-text-primary"
                    >
                      <span className="font-mono text-caption text-text-accent">0{index + 1}</span>
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="space-y-3 font-mono text-label uppercase text-text-tertiary">
              <p className="flex items-center gap-2 text-text-secondary">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                {profile.availability}
              </p>
              <p>Auckland {time}</p>
              <a href={`mailto:${profile.email}`} className="flex items-center gap-2 text-text-primary">
                <Icon name="mail" size={14} /> {profile.email}
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

export default Header

import { useEffect, useRef, useState } from 'react'
import { navItems, profile } from '../../data/site'
import Icon from '../ui/Icon'

const Header = () => {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  const toggleTheme = () => {
    const theme = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    setLight(!light)
    try {
      localStorage.setItem('ws.theme', theme)
    } catch { /* The theme still works with storage blocked. */ }
  }

  return (
    <header ref={header} className="header">
      <div className="wrap bar">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <img width="40" height="30" src="/mark.svg" alt="" />
          {profile.name}
        </a>
        <button className="menu-toggle icon-button" ref={menu} aria-controls="navigation" aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
        <nav aria-label="Primary" id="navigation" className={open ? 'open' : ''}>
          {navItems.map(({ id, label }) => (
            <a key={id} href={'#' + id} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="actions">
          <button className="icon-button" onClick={toggleTheme} aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}>
            <Icon name={light ? 'moon' : 'sun'} size={21} />
          </button>
          <a className="btn small" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <Icon name="arrowUpRight" />
          </a>
        </div>
      </div>
    </header>
  )
}

export default Header

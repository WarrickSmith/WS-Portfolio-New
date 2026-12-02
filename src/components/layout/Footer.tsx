import { profile } from '../../data/site'
import useLocalTime from '../../hooks/useLocalTime'
import Icon from '../ui/Icon'

const Footer = () => {
  const time = useLocalTime(profile.timeZone)

  return (
    <footer className="border-t border-border-subtle">
      <div className="mx-auto grid max-w-[96rem] gap-6 px-5 py-10 font-mono text-label uppercase text-text-tertiary tablet:grid-cols-3 tablet:items-center tablet:px-10">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p className="tablet:text-center">
          Designed &amp; built by directing{' '}
          <span className="text-text-secondary">Claude Code</span>
        </p>
        <div className="flex items-center gap-5 tablet:justify-end">
          <span>Auckland {time}</span>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            data-track-link="github"
            className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-text-accent"
          >
            <Icon name="github" size={14} /> GitHub
          </a>
          <a href="#top" className="text-text-secondary transition-colors hover:text-text-accent">
            Top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer

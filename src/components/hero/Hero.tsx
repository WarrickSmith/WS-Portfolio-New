import { profile } from '../../data/site'
import Icon from '../ui/Icon'
import OrchestrationField from './OrchestrationField'

const Hero = () => (
  <section className="hero" data-track-section="hero" aria-label="Introduction">
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <p className="availability"><span />{profile.availability}</p>
        <h1>AI Orchestration<br /><span>Engineer.</span></h1>
        <p className="intro">{profile.intro}</p>
        <div className="actions">
          <a className="btn primary" href="#work">View work <Icon name="arrowDown" /></a>
          <a className="btn" href={profile.githubUrl} target="_blank" rel="noreferrer" data-track-link="github">
            <Icon name="github" size={19} /> GitHub <Icon name="arrowUpRight" size={16} />
          </a>
        </div>
      </div>
      <OrchestrationField />
    </div>
  </section>
)

export default Hero

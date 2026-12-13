import portrait from '../../assets/work/warrick.webp'
import { profile } from '../../data/site'
import Icon from '../ui/Icon'

const About = () => (
  <section id="about" data-track-section="about" className="wrap block-section split">
    <div className="portrait">
      <img src={portrait} alt="Line portrait of Warrick Smith" width="220" height="275" loading="lazy" />
    </div>
    <div>
      <p className="label">About me</p>
      <h2>I’m Warrick Smith.</h2>
      <p className="lead">
        I came to software through business broking and IT service management. At NEO, I built banking applications with React, Node.js and AWS from 2022 to 2024.
      </p>
      <p className="lead">
        I use AI to automate business workflows and build my own products. I also run the infrastructure behind them, from GitHub Actions and Docker to self-hosted deployments.
      </p>
      <p className="location"><Icon name="pin" />{profile.location}</p>
    </div>
  </section>
)

export default About

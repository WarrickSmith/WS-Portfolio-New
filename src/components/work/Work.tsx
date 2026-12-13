import { useState } from 'react'
import { projects, type Project } from '../../data/projects'
import { trackEvent } from '../../tracking/engagement'
import Icon from '../ui/Icon'
import CaseStudy from './CaseStudy'
import Operations from './Operations'

const Work = () => {
  const [project, setProject] = useState<Project>()
  const [list, setList] = useState(false)

  return (
    <section id="work" data-track-section="work" className="wrap block-section">
      <div className="section-heading">
        <h2>Selected work</h2>
        <div className="views" role="group" aria-label="Project layout">
          <button aria-pressed={!list} aria-label="Grid view" onClick={() => setList(false)}><Icon name="grid" /></button>
          <button aria-pressed={list} aria-label="List view" onClick={() => setList(true)}><Icon name="list" /></button>
        </div>
      </div>
      <div className={list ? 'projects list' : 'projects'}>
        {projects.map(item => (
          <article key={item.id} data-track-section={'project:' + item.id}>
            <div className="art"><img loading="lazy" width="1050" height="348" src={item.cover} alt="" /></div>
            <div className="details">
              <p className="label">{item.category}</p>
              <h3>
                <button aria-haspopup="dialog" onClick={() => {
                  trackEvent('project', item.id)
                  setProject(item)
                }}>
                  {item.title} <Icon name="arrowUpRight" size={23} />
                </button>
              </h3>
              <p>{item.summary}</p>
              <ul className="tags">
                {item.tools.slice(0, list ? 4 : 2).map(tool => <li key={tool}>{tool}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>
      <Operations />
      {project && <CaseStudy project={project} onClose={() => setProject(undefined)} />}
    </section>
  )
}

export default Work

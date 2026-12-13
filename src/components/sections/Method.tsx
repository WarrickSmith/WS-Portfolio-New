import { useState } from 'react'
import { method } from '../../data/site'

const Method = () => {
  const [active, setActive] = useState(0)
  return (
    <section id="method" data-track-section="method" className="wrap block-section split">
      <div>
        <p className="label">My approach</p>
        <h2>Where I step in</h2>
        <p className="lead">AI agents can write an entire application. I decide what it should do and what evidence I need before I ship it.</p>
      </div>
      <div className="steps">
        {method.map(({ title, text, example }, i) => (
          <div key={title}>
            <h3>
              <button aria-expanded={active === i} aria-controls={'step-' + i} onClick={() => setActive(active === i ? -1 : i)}>
                <span className="label">0{i + 1}</span> {title}
                <span aria-hidden="true">{active === i ? '−' : '+'}</span>
              </button>
            </h3>
            <div id={'step-' + i} hidden={active !== i}>
              <p>{text}</p>
              <p className="example">{example}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Method

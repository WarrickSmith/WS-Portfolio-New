import { toolkit } from '../../data/site'
import { cn } from '../../lib/cn'

const Row = ({ items, label, reverse }: { items: string[]; label: string; reverse?: boolean }) => (
  <div className="group relative flex overflow-hidden border-t border-border-subtle py-6">
    <p className="sr-only">
      {label}: {items.join(', ')}
    </p>
    <div
      aria-hidden="true"
      className={cn(
        'motion-marquee flex w-max shrink-0 group-hover:[animation-play-state:paused]',
        reverse ? 'animate-marquee-reverse' : 'animate-marquee'
      )}
    >
      {[0, 1].map((copy) => (
        <ul key={copy} className="flex shrink-0 items-center">
          {items.map((item) => (
            <li key={`${copy}-${item}`} className="flex items-center whitespace-nowrap">
              <span
                className={cn(
                  'px-6 text-h2 tablet:px-10',
                  reverse ? 'text-text-tertiary' : 'text-text-primary'
                )}
              >
                {item}
              </span>
              <span className={cn('h-1.5 w-1.5 rounded-full', reverse ? 'bg-border-hover' : 'bg-accent-primary')} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
)

const Toolkit = () => (
  <section aria-labelledby="toolkit-title" data-track-section="toolkit" className="relative mt-28 tablet:mt-40">
    <div className="mx-auto mb-8 flex max-w-[96rem] items-end justify-between px-5 tablet:px-10">
      <h2 id="toolkit-title" className="font-mono text-label uppercase text-text-tertiary">
        <span className="text-text-accent">Toolkit</span> &nbsp;Orchestration · Engineering
      </h2>
    </div>
    <div className="[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <Row items={toolkit.orchestration} label="Orchestration" />
      <Row items={toolkit.engineering} label="Engineering" reverse />
    </div>
    <div className="border-t border-border-subtle" />
  </section>
)

export default Toolkit

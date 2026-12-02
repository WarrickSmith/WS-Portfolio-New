import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { MaskLines, Reveal } from './Reveal'

type SectionHeaderProps = {
  index: string
  label: string
  title: readonly ReactNode[]
  aside?: ReactNode
  className?: string
}

const SectionHeader = ({ index, label, title, aside, className }: SectionHeaderProps) => (
  <header className={cn('grid gap-8 desktop:grid-cols-[1fr_minmax(0,22rem)] desktop:items-end', className)}>
    <div>
      <Reveal y={12}>
        <p className="mb-6 flex items-center gap-3 font-mono text-label uppercase text-text-tertiary">
          <span className="text-text-accent">{index}</span>
          <span className="h-px w-8 bg-border-hover" />
          {label}
        </p>
      </Reveal>
      <h2 className="text-display text-text-primary">
        <MaskLines lines={title} />
      </h2>
    </div>
    {aside ? (
      <Reveal delay={0.15} className="text-body text-text-secondary">
        {aside}
      </Reveal>
    ) : null}
  </header>
)

export default SectionHeader

import { cn } from '../../lib/cn'

export const AiChips = ({ items, className }: { items: string[]; className?: string }) => (
  <ul className={cn('flex flex-wrap gap-2', className)} aria-label="How AI was used">
    {items.map((item) => (
      <li
        key={item}
        className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-accent-primary-veil px-3 py-1 font-mono text-[0.6875rem] text-text-accent"
      >
        <span className="h-1 w-1 rounded-full bg-accent-primary" />
        {item}
      </li>
    ))}
  </ul>
)

export const StackChips = ({ items, className }: { items: string[]; className?: string }) => (
  <ul className={cn('flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.6875rem] text-text-tertiary', className)} aria-label="Stack">
    {items.map((item, i) => (
      <li key={item} className="flex items-center gap-3">
        {item}
        {i < items.length - 1 ? <span className="text-border-hover">/</span> : null}
      </li>
    ))}
  </ul>
)

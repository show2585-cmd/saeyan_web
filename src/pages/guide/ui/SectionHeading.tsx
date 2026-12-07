import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function SectionHeading({
  id,
  icon: Icon,
  title,
  children,
}: {
  id: string
  icon?: LucideIcon
  title: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 id={id} className="flex items-center gap-2.5 text-3xl font-bold tracking-[-0.02em]">
        {Icon && <Icon aria-hidden className="text-point size-7" strokeWidth={1.75} />}
        {title}
      </h2>
      {children && <p className="text-muted-foreground max-w-2xl leading-relaxed">{children}</p>}
    </div>
  )
}

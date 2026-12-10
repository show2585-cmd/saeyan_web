import type { ReactNode } from 'react'

import { cn } from '@/shared/lib'

interface ChipProps {
  name: string
  checked: boolean
  onSelect: () => void
  children: ReactNode
}

/** 알약 모양 라디오 버튼 */
export function Chip({ name, checked, onSelect, children }: ChipProps) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        className={cn(
          'inline-flex h-[34px] items-center rounded-full border px-4 text-sm transition-colors',
          'peer-focus-visible:ring-ring peer-focus-visible:ring-offset-background peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2',
          checked
            ? 'border-point bg-accent text-foreground font-medium'
            : 'border-input text-muted-foreground hover:text-foreground',
        )}
      >
        <span className="pill-text">{children}</span>
      </span>
    </label>
  )
}

export function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {children}
    </div>
  )
}

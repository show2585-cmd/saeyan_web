import { useState, type ComponentProps, type ReactNode } from 'react'

import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'

export function Section({ title, hint, action, children }: { title: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="bg-card rounded-2xl border p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          {hint && <p className="text-muted-foreground mt-0.5 text-sm">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-muted-foreground text-xs">{hint}</span>}
    </label>
  )
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="focus-visible:ring-ring inline-flex min-h-8 items-center gap-2 rounded-lg text-sm outline-none focus-visible:ring-2 disabled:opacity-50"
    >
      <span className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-primary' : 'bg-input')}>
        <span className={cn('bg-card absolute top-0.5 left-0.5 size-4 rounded-full transition-transform', on && 'translate-x-4')} />
      </span>
      {label}
    </button>
  )
}

export function Chip({ on, className, ...props }: ComponentProps<'button'> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        'focus-visible:ring-ring min-h-8 rounded-full border px-3 text-sm outline-none focus-visible:ring-2 disabled:opacity-50',
        on ? 'bg-primary text-primary-foreground border-primary font-semibold' : 'bg-card hover:bg-muted',
        className,
      )}
      {...props}
    />
  )
}

/** 금액 칸. 0 이상의 정수만 */
export function Money({ value, onChange, changed, label, disabled }: { value: number; onChange: (n: number) => void; changed?: boolean; label: string; disabled?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <input
        aria-label={label}
        inputMode="numeric"
        disabled={disabled}
        value={value.toLocaleString('ko-KR')}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 8)))}
        className={cn(
          'bg-background focus-visible:ring-ring h-9 w-28 rounded-lg border px-2.5 text-right tabular-nums outline-none focus-visible:ring-2 disabled:opacity-50',
          changed && 'border-ring bg-accent',
        )}
      />
      원
    </span>
  )
}

/** 지우기: 한 번 더 눌러야 지워짐 */
export function DeleteButton({ onDelete, disabled }: { onDelete: () => void; disabled?: boolean }) {
  const [sure, setSure] = useState(false)
  return (
    <Button type="button" variant="destructive" disabled={disabled} onBlur={() => setSure(false)} onClick={() => (sure ? onDelete() : setSure(true))}>
      {sure ? '되돌릴 수 없어요. 정말 지우기' : '지우기'}
    </Button>
  )
}

export function Loading({ query }: { query: { error: Error | null } }) {
  return <p className="text-muted-foreground py-10 text-center text-sm">{query.error ? `불러오지 못했어요. ${query.error.message}` : '불러오는 중…'}</p>
}

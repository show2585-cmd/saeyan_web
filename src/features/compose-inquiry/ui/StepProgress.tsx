import { forwardRef } from 'react'

import { cn } from '@/shared/lib'

import { steps } from '../model/form'

interface StepProgressProps {
  current: number
  onGo: (step: number) => void
}

export const StepProgress = forwardRef<HTMLOListElement, StepProgressProps>(function StepProgress(
  { current, onGo },
  ref,
) {
  const p = current / (steps.length - 1)
  return (
    <ol ref={ref} aria-label="문의 양식 단계" className="relative grid scroll-mt-24 grid-cols-5">
      {/* 단계 사이 연결선 */}
      <span aria-hidden className="bg-border absolute top-4 right-[10%] left-[10%] h-0.5 rounded-full" />
      <span
        aria-hidden
        className="absolute top-4 left-[10%] h-0.5 rounded-full transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${p * 80}%`, background: 'linear-gradient(90deg, var(--sky), var(--lav))' }}
      />
      {steps.map((name, i) => {
        const state = i === current ? 'current' : i < current ? 'done' : 'todo'
        return (
          <li key={name} className="relative flex justify-center">
            <button
              type="button"
              onClick={() => onGo(i)}
              aria-current={i === current ? 'step' : undefined}
              className="focus-visible:ring-ring group flex flex-col items-center gap-1.5 rounded-lg px-1 outline-none focus-visible:ring-2"
            >
              <span
                aria-hidden
                className={cn(
                  'grid size-8 place-items-center rounded-full border-2 text-sm font-semibold transition-colors',
                  state === 'current' && 'border-point bg-point text-background',
                  state === 'done' && 'border-lav bg-accent text-point',
                  state === 'todo' && 'border-border bg-background text-muted-foreground',
                )}
              >
                <span className="pill-text">{i + 1}</span>
              </span>
              <span
                className={cn(
                  'text-xs whitespace-nowrap sm:text-sm',
                  state === 'current' ? 'text-foreground font-semibold' : 'text-muted-foreground',
                  // 좁은 화면에서는 현재 단계 이름만 보여 줌
                  state !== 'current' && 'max-sm:sr-only',
                )}
              >
                {name}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
})

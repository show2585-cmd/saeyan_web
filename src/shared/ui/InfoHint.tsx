import { CircleHelp } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'

import { cn } from '@/shared/lib'

import { Popover, PopoverContent, PopoverTrigger } from './popover'

interface InfoHintProps {
  /** 설명 제목 (용어) */
  title: string
  children: ReactNode
  className?: string
}

/**
 * 작은 ? 버튼 + 설명 팝오버.
 * - 마우스가 있는 환경: 올리면 열리고, 벗어나면 닫힘
 * - 터치 환경: 눌러서 열고, 바깥을 누르면 닫힘 (툴팁은 모바일에서 안 보이므로 팝오버 사용)
 */
export function InfoHint({ title, children, className }: InfoHintProps) {
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const isMouse = (e: React.PointerEvent) => e.pointerType === 'mouse'

  const hoverOpen = (e: React.PointerEvent) => {
    if (!isMouse(e)) return
    window.clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hoverClose = (e: React.PointerEvent) => {
    if (!isMouse(e)) return
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${title} 설명`}
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverClose}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'text-muted-foreground hover:text-point focus-visible:ring-ring inline-grid size-5 shrink-0 place-items-center rounded-full align-middle outline-none focus-visible:ring-2',
            open && 'text-point',
            className,
          )}
        >
          <CircleHelp aria-hidden className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        collisionPadding={12}
        onPointerEnter={hoverOpen}
        onPointerLeave={hoverClose}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-72 p-3.5"
      >
        <p className="font-heading text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed whitespace-pre-line">{children}</p>
      </PopoverContent>
    </Popover>
  )
}

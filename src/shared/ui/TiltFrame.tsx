import { useEffect, useRef, type ReactNode } from 'react'

import { cn } from '@/shared/lib'

interface TiltFrameProps {
  children: ReactNode
  /** 최대 기울기 (도) */
  max?: number
  className?: string
}

/**
 * 마우스를 따라 살짝 기울어지는 액자.
 * - 가장 가까운 <section> 안에서 움직일 때만 반응하고, 벗어나면 제자리로
 * - 터치 기기(마우스 없음)와 '동작 줄이기' 설정에서는 꺼짐
 * - 리렌더 없이 transform만 바꿔 가볍게 동작
 */
export function TiltFrame({ children, max = 12, className }: TiltFrameProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canHover || reduced) return

    const area: HTMLElement = el.closest('section') ?? document.body
    let raf = 0

    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        // 액자 중심 기준 -1 ~ 1
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)))
        const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)))
        // 기울면서 살짝 떠오름
        el.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) scale(1.03)`
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(raf)
      el.style.transform = ''
    }

    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [max])

  return (
    <div className={cn('[perspective:700px]', className)}>
      <div
        ref={ref}
        className="transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]"
      >
        {children}
      </div>
    </div>
  )
}

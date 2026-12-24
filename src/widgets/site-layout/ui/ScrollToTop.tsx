import { ArrowUp } from 'lucide-react'

import { cn, useReducedMotion } from '@/shared/lib'

/**
 * 맨 위로 버튼 (커미션 페이지와 같게): 600px 넘게 내리면 오른쪽 아래, 도우미 버튼 바로 위에 나타남.
 * lift: 아래에 붙는 바 높이 (useBottomLift)
 */
export function ScrollToTop({ show, lift }: { show: boolean; lift: number }) {
  const reduced = useReducedMotion()

  return (
    <button
      type="button"
      aria-label="맨 위로"
      title="맨 위로"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      // 도우미 버튼(56px) + 간격 12px 위
      style={{ bottom: lift + 16 + 56 + 12 }}
      onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
      className={cn(
        'bg-card text-point fixed right-[22px] z-30 grid size-11 place-items-center rounded-full border shadow-[0_4px_14px_rgba(46,57,98,0.12)]',
        'focus-visible:ring-ring outline-none focus-visible:ring-2',
        'transition-[opacity,scale] duration-200 ease-out',
        show ? 'scale-100 opacity-100' : 'pointer-events-none scale-90 opacity-0',
      )}
    >
      <ArrowUp aria-hidden className="size-5" strokeWidth={2} />
    </button>
  )
}

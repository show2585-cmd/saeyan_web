import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { cn, useReducedMotion } from '@/shared/lib'

/**
 * 맨 위로 버튼 (커미션 페이지와 같게): 600px 넘게 내리면 오른쪽 아래에 나타남.
 * 아래에 붙는 바(문의 금액 바, data-bottom-bar)가 화면 아래에 걸려 있으면 그 위로 올라감
 */
export function ScrollToTop() {
  const [show, setShow] = useState(false)
  const [lift, setLift] = useState(0)
  const reduced = useReducedMotion()
  const { pathname } = useLocation()

  useEffect(() => {
    const on = () => {
      setShow(window.scrollY > 600)
      const bar = document.querySelector<HTMLElement>('[data-bottom-bar]')
      const r = bar?.getBoundingClientRect()
      // 화면 아래에 붙어 있을 때만 (바닥이 화면 끝에 닿음)
      setLift(r && r.bottom >= window.innerHeight - 1 && r.top < window.innerHeight ? window.innerHeight - r.top : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [pathname])

  return (
    <button
      type="button"
      aria-label="맨 위로"
      title="맨 위로"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      style={{ bottom: lift + 16 }}
      onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
      className={cn(
        'bg-card text-point fixed right-4 z-30 grid size-11 place-items-center rounded-full border shadow-[0_4px_14px_rgba(46,57,98,0.12)]',
        'focus-visible:ring-ring outline-none focus-visible:ring-2',
        'transition-[opacity,scale] duration-200 ease-out',
        show ? 'scale-100 opacity-100' : 'pointer-events-none scale-90 opacity-0',
      )}
    >
      <ArrowUp aria-hidden className="size-5" strokeWidth={2} />
    </button>
  )
}

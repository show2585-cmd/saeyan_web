import { useEffect, useRef, type CSSProperties } from 'react'

import { OWNED_BASE } from '@/shared/config/owned'

declare global {
  interface Window {
    saeyanEvent?: (target: HTMLElement) => void
  }
}

/** 배너가 쓰는 색 이름을 웹 테마에 연결 */
const theme = {
  '--ev-main': 'var(--foreground)',
  '--ev-soft': 'var(--muted-foreground)',
  '--ev-line': 'var(--border)',
  '--ev-card': 'var(--card)',
  '--ev-accent': 'var(--lav)',
  '--ev-tag-bg': 'color-mix(in srgb, var(--lav) 55%, var(--card))',
  '--ev-tag-ink': 'var(--foreground)',
  '--ev-en': 'var(--point)',
} as CSSProperties

/** 커미션 페이지의 event-banner.js를 그대로 씀. 그 파일이 없으면 아무것도 안 보임 */
export function EventBanner() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const show = () => {
      if (ref.current) window.saeyanEvent?.(ref.current)
    }
    if (window.saeyanEvent) return show()
    const script = document.createElement('script')
    script.src = `${OWNED_BASE}event-banner.js`
    script.addEventListener('load', show)
    document.head.append(script)
    return () => script.removeEventListener('load', show)
  }, [])

  return <div ref={ref} style={theme} />
}

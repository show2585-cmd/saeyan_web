import { useEffect } from 'react'

import { applyTheme } from '@/shared/lib'

/** 라이트 · 다크를 <html>에 반영. 고른 값이 없으면 기기 설정을 따르고, 기기 설정이 바뀌면 바로 따라감 */
export function ThemeSync() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => applyTheme()
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return null
}

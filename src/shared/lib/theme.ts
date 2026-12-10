import { useEffect, useState } from 'react'

/**
 * 라이트 · 다크 고르기. 기본은 기기 설정(자동)을 따르고, 머리글 버튼으로 고르면 localStorage에 기억.
 * 기기 설정과 같은 쪽을 고르면 저장을 지워 다시 자동으로 돌아감.
 * 첫 화면 깜빡임은 index.html의 짧은 스크립트가 그리기 전에 .dark를 붙여서 막음 (같은 키 사용)
 */
export const THEME_KEY = 'theme'
type Theme = 'light' | 'dark'

const mq = () => window.matchMedia('(prefers-color-scheme: dark)')
const stored = (): Theme | null => {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}
export const resolvedTheme = (): Theme => stored() ?? (mq().matches ? 'dark' : 'light')

const META = { light: '#fafbfd', dark: '#141a2e' }

/** <html>에 .dark 반영. 바꾸는 순간 색 전환 효과가 한꺼번에 번지지 않게 잠깐 전환을 끔 */
export function applyTheme(t: Theme = resolvedTheme()) {
  const root = document.documentElement
  const style = document.createElement('style')
  style.textContent = '*,*::before,*::after{transition:none!important}'
  document.head.appendChild(style)
  root.classList.toggle('dark', t === 'dark')
  root.style.colorScheme = t
  // 주소창 색도 지금 보이는 쪽으로 (두 meta 모두)
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
    m.content = META[t]
  })
  void getComputedStyle(root).opacity
  requestAnimationFrame(() => style.remove())
  window.dispatchEvent(new Event('themechange'))
}

export function toggleTheme() {
  const next: Theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
  const system: Theme = mq().matches ? 'dark' : 'light'
  try {
    if (next === system) localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, next)
  } catch {
    /* 저장이 막힌 브라우저는 이번 방문에만 적용 */
  }
  applyTheme(next)
}

/** 지금 보이는 쪽 (버튼 아이콘 · 이름용) */
export function useTheme(): Theme {
  const [t, setT] = useState<Theme>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  useEffect(() => {
    const on = () => setT(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    on()
    window.addEventListener('themechange', on)
    return () => window.removeEventListener('themechange', on)
  }, [])
  return t
}

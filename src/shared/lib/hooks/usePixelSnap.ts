import { useLayoutEffect, useRef } from 'react'

/**
 * 작은 알약이 화면 픽셀 중간에 걸리면 배경과 글자가 따로 반올림돼 글자가 내려가 보임.
 * 카드 높이가 비율이라 소수점이 생기므로, 배치가 바뀔 때마다 위치를 픽셀에 맞춤.
 */
export function usePixelSnap<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const snap = () => {
      el.style.top = el.style.left = ''
      el.style.position = 'relative'
      const dpr = window.devicePixelRatio || 1
      const box = el.getBoundingClientRect()
      const y = (box.top + window.scrollY) * dpr
      const x = (box.left + window.scrollX) * dpr
      el.style.top = `${(Math.round(y) - y) / dpr}px`
      el.style.left = `${(Math.round(x) - x) / dpr}px`
    }
    const observer = new ResizeObserver(snap)
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [])
  return ref
}

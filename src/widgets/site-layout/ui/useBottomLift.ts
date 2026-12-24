import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 오른쪽 아래 떠 있는 버튼들(도우미 · 맨 위로)이 피해야 할 높이.
 * 아래에 붙는 바(문의 금액 바 · 담은 상품 바, data-bottom-bar)가 화면 아래에 걸려 있으면 그 높이만큼 올라감
 */
export function useBottomLift() {
  const [lift, setLift] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 600)
      const bar = document.querySelector<HTMLElement>('[data-bottom-bar]')
      const r = bar?.getBoundingClientRect()
      // 화면 아래에 붙어 있을 때만 (바닥이 화면 끝에 닿음)
      setLift(r && r.bottom >= window.innerHeight - 1 && r.top < window.innerHeight ? window.innerHeight - r.top : 0)
    }
    on()
    // 스크롤 없이 페이지 길이가 바뀔 때(이미지 로드 · 무한 스크롤 · 단계 이동)도 다시 계산
    const ro = new ResizeObserver(on)
    ro.observe(document.body)
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [pathname])

  return { lift, scrolled }
}

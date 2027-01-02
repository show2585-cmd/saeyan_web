import { useState, type CSSProperties, type PointerEvent } from 'react'

interface Drag {
  list: string
  from: number
  to: number
  dy: number
  height: number
}

/** 화면 위아래 끝에서 이만큼(px) 안으로 가면 저절로 스크롤됨 */
const EDGE = 72

/**
 * 손잡이를 끌어 목록 순서 바꾸기 (마우스 · 터치). 줄은 <ul> 바로 아래 <li>여야 함.
 * 끄는 동안은 자리만 옮겨 보이고, 놓을 때 onDrop(원래 자리, 새 자리)을 한 번 부름
 */
export function useDragSort() {
  const [drag, setDrag] = useState<Drag | null>(null)

  const start = (e: PointerEvent<HTMLElement>, list: string, from: number, onDrop: (from: number, to: number) => void) => {
    if (e.button !== 0 || !e.isPrimary || drag) return
    const handle = e.currentTarget
    const row = handle.closest('li')
    if (!row?.parentElement) return
    const rects = [...row.parentElement.children].map((el) => el.getBoundingClientRect())
    const me = rects[from]
    const id = e.pointerId
    const startY = e.clientY
    const startScroll = window.scrollY
    let y = startY
    let to = from
    let frame = 0

    const update = () => {
      // 목록 밖으로는 나가지 않게
      const dy = Math.min(rects[rects.length - 1].bottom - me.bottom, Math.max(rects[0].top - me.top, y - startY + window.scrollY - startScroll))
      to = from
      rects.forEach((r, i) => {
        const middle = r.top + r.height / 2
        if (i > from && me.bottom + dy > middle) to = Math.max(to, i)
        if (i < from && me.top + dy < middle) to = Math.min(to, i)
      })
      setDrag({ list, from, to, dy, height: me.height })
    }
    const tick = () => {
      if (!handle.isConnected) return
      const by = y < EDGE ? y - EDGE : Math.max(0, y - (window.innerHeight - EDGE))
      if (by) {
        window.scrollBy({ top: by / 6, behavior: 'instant' })
        update()
      }
      frame = requestAnimationFrame(tick)
    }
    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== id) return
      y = ev.clientY
      update()
    }
    const end = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== id) return
      cancelAnimationFrame(frame)
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', end)
      handle.removeEventListener('lostpointercapture', end)
      setDrag(null)
      // 전화가 오는 등 중간에 끊기면(pointerup이 아니면) 옮기지 않음
      if (ev.type === 'pointerup' && to !== from) onDrop(from, to)
    }
    handle.setPointerCapture(id)
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', end)
    handle.addEventListener('lostpointercapture', end)
    frame = requestAnimationFrame(tick)
    setDrag({ list, from, to, dy: 0, height: me.height })
  }

  /** i번째 줄에 줄 스타일 */
  const style = (list: string, i: number): CSSProperties | undefined => {
    if (drag?.list !== list) return undefined
    if (i === drag.from) return { transform: `translateY(${drag.dy}px)`, position: 'relative', zIndex: 10 }
    const shift = i > drag.from && i <= drag.to ? -drag.height : i < drag.from && i >= drag.to ? drag.height : 0
    return { transform: `translateY(${shift}px)`, transition: 'transform 150ms' }
  }

  return { start, style, isDragging: (list: string, i: number) => drag?.list === list && drag.from === i }
}

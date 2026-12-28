import { MessageCircleQuestion, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { findExample, type Work } from '@/entities/work'
import { AssistantChat } from '@/features/ask-assistant'
import { WorkViewer } from '@/features/view-work'
import { cn, track } from '@/shared/lib'

/**
 * 모든 페이지 오른쪽 아래 떠 있는 사이트 안내 도우미.
 * 닫아도 대화는 남아 있음 (페이지를 옮겨도 레이아웃이 그대로라 유지됨).
 * 휴대폰은 화면을 거의 다 덮는 창, 넓은 화면은 버튼 위 작은 창
 */
export function FloatingAssistant({ lift }: { lift: number }) {
  const [open, setOpen] = useState(false)
  const [example, setExample] = useState<Work | null>(null)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Esc로 닫기 (작업물 창이 열려 있으면 그 창이 먼저 닫힘)
  useEffect(() => {
    if (!open || example) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      setOpen(false)
      buttonRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, example])

  return (
    <>
      <section
        id={panelId}
        role="dialog"
        aria-label="사이트 안내 도우미"
        hidden={!open}
        style={{ ['--lift' as string]: `${lift}px` }}
        className={cn(
          'bg-card fixed z-40 flex flex-col overflow-hidden border shadow-[0_18px_48px_-12px_rgb(44_55_96/0.35)]',
          // 휴대폰: 머리글 아래부터 화면 아래까지
          'inset-x-2 top-[4.5rem] bottom-2 rounded-2xl',
          // 넓은 화면: 버튼 위에 뜨는 창
          'sm:inset-x-auto sm:top-auto sm:right-4 sm:bottom-[calc(var(--lift)+5.5rem)] sm:h-[min(38rem,calc(100svh-var(--lift)-8rem))] sm:w-[23rem] sm:rounded-3xl',
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
          <div>
            <h2 className="text-base">사이트 안내 도우미</h2>
            <p className="text-muted-foreground text-xs">가격 · 옵션 · 진행 과정 · 보유 상품</p>
          </div>
          <button
            type="button"
            aria-label="도우미 닫기"
            onClick={() => {
              setOpen(false)
              buttonRef.current?.focus()
            }}
            className="hover:bg-muted grid size-9 place-items-center rounded-full"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <AssistantChat
          className="min-h-0 flex-1"
          onShowExample={(id) => setExample(findExample(id) ?? null)}
          onNavigate={() => setOpen(false)}
        />
      </section>

      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? '도우미 닫기' : '궁금한 점 물어보기'}
        title={open ? '도우미 닫기' : '궁금한 점 물어보기'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (!open) track('assistant_open')
          setOpen(!open)
        }}
        style={{ bottom: lift + 16 }}
        className={cn(
          'bg-primary text-primary-foreground fixed right-4 z-40 grid size-14 place-items-center rounded-full shadow-[0_8px_24px_-6px_rgb(44_55_96/0.45)]',
          'focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'transition-transform duration-200 ease-out motion-safe:hover:scale-105',
          // 휴대폰에서 창이 열리면 버튼은 창 닫기 단추가 대신하므로 숨김
          open && 'max-sm:hidden',
        )}
      >
        {open ? (
          <X aria-hidden className="size-6" strokeWidth={2.2} />
        ) : (
          <MessageCircleQuestion aria-hidden className="size-6" strokeWidth={2} />
        )}
      </button>

      <WorkViewer work={example} onClose={() => setExample(null)} />
    </>
  )
}

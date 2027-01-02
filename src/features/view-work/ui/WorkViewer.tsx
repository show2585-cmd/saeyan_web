import { useEffect, useState, type SyntheticEvent } from 'react'
import { Link } from 'react-router-dom'

import { ItemRows, ownedItemsOf } from '@/entities/booth-item'
import { findExample, workKindLabel, type Work } from '@/entities/work'
import { routePaths } from '@/shared/config'
import { cn, track, useReducedMotion } from '@/shared/lib'
import { AlphaVideo, Button, Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui'

interface WorkViewerProps {
  work: Work | null
  onClose: () => void
}

export function WorkViewer({ work, onClose }: WorkViewerProps) {
  return (
    <Dialog open={work !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto p-0 sm:max-w-4xl">
        {work && (work.compare ? <CompareBody work={work} /> : <WorkViewerBody key={work.id} work={work} />)}
      </DialogContent>
    </Dialog>
  )
}

/** 모아 보기(색상 · 그림자): 버튼으로 방식을 바꾸고, 그 아래는 원래 예시 창 그대로 */
function CompareBody({ work }: { work: Work }) {
  const items = work.compare!.map((id) => findExample(id)).filter((w) => w !== undefined)
  const [picked, setPicked] = useState(0)
  const current = items[picked]

  return (
    <div>
      <div className="flex justify-center gap-2 px-4 pt-12 pb-2" role="group" aria-label="예시 고르기">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
            className={cn(
              'focus-visible:ring-ring inline-flex h-9 items-center rounded-full border px-4 text-sm font-semibold outline-none focus-visible:ring-2',
              i === picked ? 'border-point text-point bg-accent/60' : 'text-muted-foreground',
            )}
          >
            <span className="pill-text">{item.title.replace(' 헤어', '')}</span>
          </button>
        ))}
      </div>
      <WorkViewerBody key={current.id} work={current} />
    </div>
  )
}

/** 사진·영상은 원본 픽셀보다 크게 늘리지 않음 (휴대폰은 화면이 촘촘해 제외) */
function capToNative(e: SyntheticEvent) {
  const el = e.target as HTMLElement
  if (window.matchMedia('(max-width: 600px)').matches) return
  const width = el instanceof HTMLImageElement ? el.naturalWidth : el instanceof HTMLVideoElement ? el.videoWidth : 0
  // 사파리용 투명 영상은 숨긴 video 옆의 canvas가 화면에 보임
  const shown = el.nextElementSibling instanceof HTMLCanvasElement ? el.nextElementSibling : el
  if (!width || el.closest('button')) return
  // 화면 일부를 늘려 만든 파일은 늘리기 전 폭까지만
  const limit = Number(el.closest('figure')?.dataset.maxWidth) || Infinity
  shown.style.maxWidth = `min(100%, ${Math.min(limit, Math.floor(width / (window.devicePixelRatio || 1)))}px)`
  shown.style.marginInline = 'auto'
}

function WorkViewerBody({ work }: { work: Work }) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const current = work.images[index] ?? work.images[0]
  const label = current.caption ?? work.title
  const count = work.images.length
  const outfits = (work.outfits ?? []).map((o) => ({ ...o, items: ownedItemsOf(o.itemIds) })).filter((o) => o.items.length)

  useEffect(() => {
    track('view_work', { work_id: work.id, work_title: work.title, work_kind: work.kind })
  }, [work.id, work.title, work.kind])

  // 좌우 방향키로 앞뒤 사진. 영상에 초점이 있어도 넘어가게 먼저 받는다
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
      if (!step || count < 2 || e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      e.stopPropagation()
      setIndex((i) => (i + step + count) % count)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [count])

  return (
    <div className="grid sm:grid-cols-[1.4fr_1fr]">
      <figure data-max-width={current.maxWidth} className="m-0 flex min-w-0 flex-col justify-center" onLoadCapture={capToNative} onLoadedMetadataCapture={capToNative}>
        {current.video && work.alpha ? (
          <AlphaVideo
            key={current.video}
            src={current.video}
            poster={current.src}
            controls
            play={reduced ? 'manual' : 'auto'}
            label={`${work.title} ${label}`}
            className="max-h-[70svh] w-full object-contain"
          />
        ) : current.video ? (
          <video
            // 다른 영상으로 바꾸면 처음부터 다시 재생
            key={current.video}
            src={current.video}
            poster={current.src}
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            muted
            loop
            playsInline
            autoPlay={!reduced}
            preload="metadata"
            aria-label={`${work.title} ${label}`}
            className="max-h-[70svh] w-full object-contain"
          />
        ) : (
          <img src={current.src} alt={label} className="max-h-[70svh] w-full object-contain" />
        )}

        {work.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3" role="tablist" aria-label="보기 선택">
            {work.images.map((m, i) => (
              <button
                key={`${m.src}-${i}`}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={m.caption ?? `${i + 1}번`}
                onClick={() => setIndex(i)}
                className={cn(
                  'focus-visible:ring-ring relative size-14 shrink-0 overflow-hidden rounded-lg outline-none focus-visible:ring-2',
                  i === index ? 'ring-lav ring-2' : 'opacity-60 hover:opacity-100',
                )}
              >
                <img src={m.src} alt="" loading="lazy" className="size-full object-cover" />
                {m.video && (
                  <span aria-hidden className="absolute inset-0 grid place-items-center bg-black/30">
                    <svg viewBox="0 0 24 24" className="size-5 fill-white">
                      <path d="M8 5.5v13l10.5-6.5z" />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </figure>
      <div className="flex flex-col gap-3 p-6">
        <p className="text-point text-sm font-medium">{workKindLabel[work.kind]}</p>
        <DialogTitle className="font-heading text-2xl">{work.title}</DialogTitle>
        <DialogDescription className={work.kind === 'example' ? 'sr-only' : 'text-foreground/80 text-base leading-relaxed'}>
          {work.description}
        </DialogDescription>
        {work.kind === 'personal' && <p className="text-muted-foreground text-sm">셰이더: lilToon</p>}
        {work.base && (
          <p className="text-muted-foreground text-sm">
            베이스 아바타:{' '}
            {work.baseUrl ? (
              <a href={work.baseUrl} target="_blank" rel="noopener noreferrer" className="text-foreground font-medium underline underline-offset-4">
                {work.base} (BOOTH ↗)
              </a>
            ) : (
              work.base
            )}
          </p>
        )}
        {outfits.length > 0 && (
          <section aria-label="예시 구성" className="mt-1 flex flex-col gap-3 border-t pt-4">
            <div>
              <h3 className="text-sm font-bold">예시 구성</h3>
              <p className="text-muted-foreground mt-0.5 text-xs">사진에 쓴 상품이에요. 문의 양식에서 한 번에 담을 수 있어요.</p>
            </div>
            {outfits.map((o) => (
              <div key={o.id}>
                <p className="text-point mb-2 text-sm font-semibold">{o.name}</p>
                <ItemRows items={o.items} />
              </div>
            ))}
          </section>
        )}
        {work.kind === 'personal' && (
          <div className="mt-2 flex flex-col items-start gap-2">
            {work.status === 'sold' ? (
              <>
                <span className="bg-muted text-muted-foreground inline-flex h-7 items-center rounded-full px-3 text-sm font-medium">
                  <span className="pill-text">판매 완료</span>
                </span>
                <Button size="lg" className="rounded-full px-6" disabled>
                  <span className="pill-text">이 아바타로 견적 내기</span>
                </Button>
              </>
            ) : (
              <>
                {work.status === 'reserved' && (
                  <span className="inline-flex h-7 items-center rounded-full bg-[#2c3760] px-3 text-sm font-medium text-white dark:bg-[#96d6e2] dark:text-[#141a2e]">
                    <span className="pill-text">예약중</span>
                  </span>
                )}
                <Button size="lg" className="rounded-full px-6" disabled={work.status === 'reserved'} asChild={work.status !== 'reserved'}>
                  {work.status === 'reserved' ? (
                    <span className="pill-text">이 아바타로 견적 내기</span>
                  ) : (
                    <Link to={`${routePaths.contact}?work=${encodeURIComponent(work.title)}`}>
                      <span className="pill-text">이 아바타로 견적 내기</span>
                    </Link>
                  )}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

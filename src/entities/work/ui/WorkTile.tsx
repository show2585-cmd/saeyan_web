import { cn, usePixelSnap } from '@/shared/lib'
import { LoopVideo } from '@/shared/ui'

import { type Work } from '../model/types'

interface WorkTileProps {
  work: Work
  onOpen?: (work: Work) => void
  featured?: boolean
  /** 그리드 행 높이에 맞춰 늘어남. 옆에 높이를 정해 줄 카드가 있을 때만 켜야 함 */
  fill?: boolean
  className?: string
}

export function WorkTile({ work, onOpen, featured, fill, className }: WorkTileProps) {
  const media = cn(
    'absolute inset-0 h-full w-full',
    work.coverFit === 'bottom' ? 'object-contain object-bottom' : work.coverFit === 'contain' ? 'object-contain p-2' : 'object-cover',
  )
  const badge = usePixelSnap<HTMLSpanElement>()
  return (
    <button
      type="button"
      onClick={() => onOpen?.(work)}
      className={cn(
        'group flex w-full flex-col rounded-2xl text-left',
        'focus-visible:ring-ring focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        fill ? 'aspect-[4/5] sm:aspect-auto sm:h-full' : 'aspect-[4/5]',
        className,
      )}
    >
      {/* 배경 없이 실선 테두리만. 이름은 칸 안 아래에 글자로 (알약은 태그만) */}
      <span className="border-border bg-accent/20 relative isolate block min-h-0 w-full flex-1 overflow-hidden rounded-2xl border">
        {work.preview ? (
          <LoopVideo src={work.preview} alpha={work.alpha} poster={work.cover} className={cn(media, work.previewClass)} />
        ) : (
          <img src={work.cover} alt="" loading="lazy" className={media} />
        )}
        {/* 어두운 옷 위에서도 읽히게 아래만 옅게 밝힘 */}
        <span className="from-background/95 via-background/70 text-foreground absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t to-transparent px-3.5 pt-7 pb-3">
          <span className={cn('font-heading min-w-0 font-semibold', featured ? 'text-lg' : 'text-[13px] sm:text-base')}>
            {work.title}
          </span>
          {work.status && (
            <span
              ref={badge}
              className={cn(
                'inline-flex h-[19px] shrink-0 items-center rounded-full px-2.5 text-xs font-medium',
                work.status === 'available' && 'bg-lav text-[#2c3760]',
                work.status === 'reserved' && 'bg-[#2c3760] text-white dark:bg-[#96d6e2] dark:text-[#141a2e]',
                work.status === 'sold' && 'bg-muted text-muted-foreground',
              )}
            >
              <span className="pill-text">{work.status === 'available' ? '개인작' : work.status === 'reserved' ? '예약중' : '판매 완료'}</span>
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

import { cn } from '@/shared/lib'
import { LoopVideo } from '@/shared/ui'

import { workKindLabel, type Work } from '../model/types'

interface WorkTileProps {
  work: Work
  onOpen?: (work: Work) => void
  featured?: boolean
  /** 그리드 행 높이에 맞춰 늘어남. 옆에 높이를 정해 줄 카드가 있을 때만 켜야 함 */
  fill?: boolean
  className?: string
}

export function WorkTile({ work, onOpen, featured, fill, className }: WorkTileProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(work)}
      className={cn(
        'group relative block w-full overflow-hidden rounded-2xl text-left',
        work.transparent ? 'bg-accent' : 'bg-black',
        'focus-visible:ring-ring focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        fill ? 'aspect-[4/5] sm:aspect-auto sm:h-full' : 'aspect-[4/5]',
        className,
      )}
    >
      {work.preview ? (
        <LoopVideo
          src={work.preview}
          poster={work.cover}
          className={cn(
            'absolute inset-0 h-full w-full',
            work.coverFit === 'contain' ? 'object-contain pb-10' : 'object-cover',
          )}
        />
      ) : (
        <img
          src={work.cover}
          alt=""
          loading="lazy"
          className={cn(
            'absolute inset-0 h-full w-full',
            work.coverFit === 'contain' ? 'object-contain pb-10' : 'object-cover',
          )}
        />
      )}
      {/* 투명 사진(헤어 예시)은 밝은 바탕이라 검은 그림자 대신 바탕색 그림자 + 진한 글씨 */}
      <span
        className={cn(
          'absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t to-transparent p-4 pt-16',
          work.transparent ? 'from-accent via-accent/70 text-foreground' : 'from-black/85 via-black/45 text-white',
        )}
      >
        <span>
          {/* 분류는 개인작에만. 연출 예시는 필터가 이미 말해 줌 */}
          {work.kind === 'personal' && <span className="block text-xs text-white">{workKindLabel[work.kind]}</span>}
          <span className={cn('font-heading block font-semibold', featured ? 'text-2xl' : 'text-base')}>
            {work.title}
          </span>
        </span>
        {work.status && (
          <span
            className={cn(
              'inline-flex h-5 shrink-0 items-center rounded-full px-2.5 text-xs font-medium',
              work.status === 'available' ? 'bg-lav text-[#2c3760]' : 'bg-white/20 text-white',
            )}
          >
            <span className="pill-text">{work.status === 'available' ? '판매 중' : '판매 완료'}</span>
          </span>
        )}
      </span>
    </button>
  )
}

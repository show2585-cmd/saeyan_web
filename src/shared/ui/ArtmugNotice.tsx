import { Info } from 'lucide-react'

import { site } from '@/shared/config'
import { cn } from '@/shared/lib'

/**
 * 아트머그 등록 전 유의사항. site.links.artmug에 주소를 넣으면 자동으로 사라짐
 */
export function ArtmugNotice({ className }: { className?: string }) {
  if (site.links.artmug) return null
  return (
    <p
      role="note"
      className={cn(
        'border-peach/60 bg-peach/10 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed',
        className,
      )}
    >
      <Info aria-hidden className="text-mint-deep mt-0.5 size-4 shrink-0" />
      <span>
        아트머그 등록을 준비하고 있어요. 지금은 문의 양식으로 <b className="font-semibold">예상 견적만</b> 확인할 수
        있고, 실제 주문과 문의는 아트머그 오픈 후에 받아요.
      </span>
    </p>
  )
}

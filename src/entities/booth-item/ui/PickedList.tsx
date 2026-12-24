import { ArrowUpRight, X } from 'lucide-react'

import { cn } from '@/shared/lib'

import { boothItems } from '../model/items'
import { ownedItemUrl, ownedShopLabel, type OwnedItemId } from '../model/types'

type PickedListProps = {
  ids: OwnedItemId[]
  onRemove: (id: OwnedItemId) => void
  onClear: () => void
  className?: string
}

/** 담은 상품 목록: 하나씩 빼기(×) · 전부 빼기 */
export function PickedList({ ids, onRemove, onClear, className }: PickedListProps) {
  const picked = ids.map((id) => boothItems.find((b) => b.id === id)).filter((b) => b !== undefined)
  return (
    <div className={className}>
      <div className="flex items-center justify-between py-2">
        <b className="text-sm">담은 상품</b>
        <button
          type="button"
          onClick={onClear}
          disabled={!picked.length}
          className="text-muted-foreground hover:bg-accent hover:text-foreground -mr-2 rounded-lg px-2 py-1.5 text-[13px] font-bold disabled:pointer-events-none disabled:opacity-40"
        >
          전부 빼기
        </button>
      </div>
      <ul className={cn('overflow-y-auto border-t')}>
        {picked.length ? (
          picked.map((b) => (
            <li key={b.id} className="flex items-center gap-3 border-b py-2.5 last:border-b-0">
              <img src={b.thumb} alt="" className="size-11 shrink-0 rounded-[10px] object-cover" />
              <div className="min-w-0 flex-1">
                <a
                  href={ownedItemUrl(b.id)}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-1 text-sm font-extrabold hover:underline"
                >
                  <span className="truncate">{b.name}</span>
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0" strokeWidth={2.4} />
                </a>
                <span className="text-muted-foreground/80 text-xs">{ownedShopLabel(b)}</span>
              </div>
              <button
                type="button"
                onClick={() => onRemove(b.id)}
                aria-label={`${b.name} 빼기`}
                className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-9 shrink-0 place-items-center rounded-lg"
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))
        ) : (
          <li className="text-muted-foreground py-6 text-center text-sm">하트를 눌러 상품을 담아 주세요.</li>
        )}
      </ul>
    </div>
  )
}

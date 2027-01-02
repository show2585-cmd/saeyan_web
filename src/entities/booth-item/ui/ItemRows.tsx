import { Check, Plus, X } from 'lucide-react'

import { cn } from '@/shared/lib'

import { ownedItemUrl, ownedShopLabel, type BoothItem, type OwnedItemId } from '../model/types'

interface ItemRowsProps {
  items: BoothItem[]
  className?: string
  /** 담긴 상품. 사진에 체크가 나옴 */
  picked?: OwnedItemId[]
  /** 넣으면 줄마다 담기(+) · 빼기(×) 버튼이 나옴 */
  onToggle?: (id: OwnedItemId) => void
}

/** 상품 사진 · 이름 줄. 누르면 상품 페이지가 새 창으로 열림 */
export function ItemRows({ items, className, picked, onToggle }: ItemRowsProps) {
  return (
    <ul className={cn('grid gap-2', className)}>
      {items.map((b) => (
        <li key={b.id} className="flex min-w-0 items-center gap-1">
          <a
            href={ownedItemUrl(b.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="group focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2"
          >
            <span className="relative shrink-0">
              <img src={b.thumb} alt="" loading="lazy" className="bg-muted size-11 rounded-lg object-cover" />
              {picked?.includes(b.id) && (
                <span className="bg-primary text-primary-foreground ring-card absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full ring-2">
                  <Check aria-hidden className="size-3" strokeWidth={3.5} />
                  <span className="sr-only">담음</span>
                </span>
              )}
            </span>
            <span className="min-w-0 text-sm">
              <span className="block truncate font-medium underline-offset-4 group-hover:underline">{b.name}</span>
              <span className="text-muted-foreground block truncate text-xs">{ownedShopLabel(b)}</span>
            </span>
          </a>
          {onToggle && (
            <button
              type="button"
              onClick={() => onToggle(b.id)}
              aria-label={`${b.name} ${picked?.includes(b.id) ? '빼기' : '담기'}`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring grid size-9 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2"
            >
              {picked?.includes(b.id) ? <X aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

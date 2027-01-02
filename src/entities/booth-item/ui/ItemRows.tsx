import { X } from 'lucide-react'

import { cn } from '@/shared/lib'

import { ownedItemUrl, ownedShopLabel, type BoothItem, type OwnedItemId } from '../model/types'

interface ItemRowsProps {
  items: BoothItem[]
  className?: string
  /** 담긴 상품. 이 상품에만 빼기(×)가 나옴 */
  picked?: OwnedItemId[]
  onRemove?: (id: OwnedItemId) => void
}

/** 상품 사진 · 이름 줄. 누르면 상품 페이지가 새 창으로 열림 */
export function ItemRows({ items, className, picked, onRemove }: ItemRowsProps) {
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
            <img src={b.thumb} alt="" loading="lazy" className="bg-muted size-11 shrink-0 rounded-lg object-cover" />
            <span className="min-w-0 text-sm">
              <span className="block truncate font-medium underline-offset-4 group-hover:underline">{b.name}</span>
              <span className="text-muted-foreground block truncate text-xs">{ownedShopLabel(b)}</span>
            </span>
          </a>
          {onRemove && picked?.includes(b.id) && (
            <button
              type="button"
              onClick={() => onRemove(b.id)}
              aria-label={`${b.name} 빼기`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring grid size-9 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

import { cn } from '@/shared/lib'

import { ownedItemUrl, ownedShopLabel, type BoothItem } from '../model/types'

/** 상품 사진 · 이름 줄. 누르면 상품 페이지가 새 창으로 열림 */
export function ItemRows({ items, className }: { items: BoothItem[]; className?: string }) {
  return (
    <ul className={cn('grid gap-2', className)}>
      {items.map((b) => (
        <li key={b.id} className="min-w-0">
          <a
            href={ownedItemUrl(b.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="group focus-visible:ring-ring flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2"
          >
            <img src={b.thumb} alt="" loading="lazy" className="bg-muted size-11 shrink-0 rounded-lg object-cover" />
            <span className="min-w-0 text-sm">
              <span className="block truncate font-medium underline-offset-4 group-hover:underline">{b.name}</span>
              <span className="text-muted-foreground block truncate text-xs">{ownedShopLabel(b)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

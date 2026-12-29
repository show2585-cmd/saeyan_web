import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { boothItems } from '../model/list'
import { ownedItemUrl, type OwnedItemId } from '../model/types'

type PickedListProps = {
  ids: OwnedItemId[]
  onRemove: (id: OwnedItemId) => void
  onClear: () => void
  className?: string
}

/** 담은 상품: 항상 보이는 사진 줄. 하나씩 빼기(×) · 전부 빼기 */
export function PickedList({ ids, onRemove, onClear, className }: PickedListProps) {
  const picked = ids.map((id) => boothItems.find((b) => b.id === id)).filter((b) => b !== undefined)
  const [open, setOpen] = useState(true)
  return (
    <div className={className}>
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="-ml-2 [-webkit-tap-highlight-color:transparent] inline-flex items-center gap-1 rounded-lg px-2 py-1"
        >
          <span>
            담은 상품 <b className="text-foreground">{picked.length}</b>개
          </span>
          <ChevronDown
            aria-hidden
            className={`text-foreground size-3.5 transition-transform ${open ? '' : 'rotate-180'}`}
            strokeWidth={2.6}
          />
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={!picked.length}
          className="[-webkit-tap-highlight-color:transparent] rounded-lg px-2 py-1 text-[13px] font-bold disabled:pointer-events-none disabled:opacity-40"
        >
          전부 빼기
        </button>
      </div>
      <ul className={open ? 'flex gap-2.5 overflow-x-auto pt-2 pr-2' : 'hidden'}>
        {picked.length ? (
          picked.map((b) => (
            <li key={b.id} className="relative shrink-0">
              <a href={ownedItemUrl(b.id)} target="_blank" rel="noopener" title={b.name} className="block">
                <img src={b.thumb} alt={b.name} className="size-13 rounded-[10px] object-cover" />
              </a>
              <button
                type="button"
                onClick={() => onRemove(b.id)}
                aria-label={`${b.name} 빼기`}
                className="text-card absolute -top-1.5 -right-1.5 size-[22px] rounded-full before:absolute before:-inset-1.5"
              >
                <svg aria-hidden viewBox="0 0 22 22" className="block size-[22px]">
                  <circle cx="11" cy="11" r="10" className="fill-foreground stroke-card" strokeWidth={2} />
                  <path d="m8 8 6 6M14 8l-6 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} />
                </svg>
              </button>
            </li>
          ))
        ) : (
          <li className="text-muted-foreground flex h-13 items-center text-[13px]">+를 눌러 상품을 담아 주세요.</li>
        )}
      </ul>
    </div>
  )
}

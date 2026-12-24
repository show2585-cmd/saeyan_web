import { ArrowRight, Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { boothItems, OwnedBrowser, PickedList, setBoothPicks, toggleBoothPick, useBoothPicks } from '@/entities/booth-item'
import { routePaths } from '@/shared/config'
import { Dialog, DialogContent, DialogDescription, DialogTitle, PageTitle } from '@/shared/ui'

/** 보유 상품: 하트로 담으면 문의 양식의 상품 링크 칸에 자동으로 들어감 */
export function OwnedPage() {
  const picks = useBoothPicks()
  const [cartOpen, setCartOpen] = useState(false)
  const picked = picks.map((id) => boothItems.find((b) => b.id === id)).filter((b) => b !== undefined)

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <PageTitle name="보유 상품" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">보유 상품</h1>
          <p className="text-muted-foreground mt-4 leading-relaxed">
            새얀이 보유한 상품이에요.
            <br className="sm:hidden" /> 아바타를 선택하면 대응하는 상품만 볼 수 있어요.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="bg-card hover:bg-accent/60 inline-flex h-[42px] shrink-0 items-center gap-2 self-end rounded-[10px] border pr-3 pl-[10.35px] text-sm font-bold transition-colors"
        >
          <Heart aria-hidden className="size-5" fill={picked.length ? 'currentColor' : 'none'} strokeWidth={2} />
          담은 상품
          <span className="bg-accent inline-grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-xs font-extrabold">
            <span className="pill-text">{picked.length}</span>
          </span>
        </button>
      </div>

      <div className="mt-9">
        <OwnedBrowser wide picked={picks} onToggle={toggleBoothPick} />
      </div>

      <p className="text-muted-foreground flex items-center gap-2 border-t pt-5 text-sm">
        양측 구매 원칙에 따라 새얀이 보유하지 않은 상품은 선물하기로 보내 주세요.
      </p>

      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="gap-0 p-6 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-md">
          <DialogTitle className="text-2xl font-normal">
            담은 상품 <span style={{ color: 'var(--ring)' }}>{picked.length}</span>
          </DialogTitle>
          <DialogDescription className="text-muted-foreground mt-2 text-sm">
            담은 상품은 문의 양식의 상품 링크 칸에 자동으로 들어가요.
          </DialogDescription>
          <PickedList
            ids={picks}
            onRemove={toggleBoothPick}
            onClear={() => setBoothPicks([])}
            className="mt-3 [&_ul]:max-h-[46svh]"
          />
          <Link
            to={`${routePaths.contact}?from=owned`}
            className="bg-primary text-primary-foreground mt-5 flex h-[52px] items-center justify-center gap-2 rounded-xl text-base font-extrabold"
          >
            <span className="pill-text">문의하러 가기</span>
            <ArrowRight aria-hidden className="size-5" strokeWidth={2.2} />
          </Link>
        </DialogContent>
      </Dialog>
    </div>
  )
}

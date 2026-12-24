import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { OwnedBrowser, PickedList, setBoothPicks, toggleBoothPick, useBoothPicks } from '@/entities/booth-item'
import { routePaths } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

/** 보유 상품: 하트로 담으면 문의 양식의 상품 링크 칸에 자동으로 들어감 */
export function OwnedPage() {
  const picks = useBoothPicks()
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <PageTitle name="보유 상품" />
      <div>
        <h1 className="text-4xl font-bold sm:text-5xl">보유 상품</h1>
        <p className="text-muted-foreground mt-4 leading-relaxed">
          새얀이 보유한 상품이에요.
          <br className="sm:hidden" /> 아바타를 선택하면 대응하는 상품만 볼 수 있어요.
        </p>
      </div>

      <div className="mt-9">
        <OwnedBrowser
          wide
          picked={picks}
          onToggle={toggleBoothPick}
          stickyTop="calc(4rem + 1px)"
          stickyClassName="bg-background -mx-5 px-5 max-md:pt-3"
        />
      </div>

      <p className="text-muted-foreground flex items-center gap-2 border-t pt-5 text-sm">
        양측 구매 원칙에 따라 새얀이 보유하지 않은 상품은 선물하기로 보내 주세요.
      </p>

      {/* 담은 상품은 늘 화면 아래에 */}
      <div
        data-bottom-bar
        className="bg-card/95 sticky bottom-0 z-10 -mx-5 mt-4 flex items-end gap-3 border-t px-5 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border"
      >
        <PickedList ids={picks} onRemove={toggleBoothPick} onClear={() => setBoothPicks([])} className="min-w-0 flex-1" />
        <Link
          to={`${routePaths.contact}?from=owned`}
          className="bg-primary text-primary-foreground flex h-13 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold"
        >
          <span className="pill-text">문의하러 가기</span>
          <ArrowRight aria-hidden className="size-4 max-sm:hidden" strokeWidth={2.2} />
        </Link>
      </div>
    </div>
  )
}

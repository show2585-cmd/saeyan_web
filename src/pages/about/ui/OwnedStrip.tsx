import { Link } from 'react-router-dom'

import { boothItems } from '@/entities/booth-item'
import { routePaths } from '@/shared/config'

/** 최근에 들인 상품 몇 개만 띠로 흐르게 (전부 불러오면 무거움) */
const recent = [...boothItems].sort((a, b) => b.released.localeCompare(a.released)).slice(0, 14)

/** 메인 보유 상품 안내: 상품 썸네일이 옆으로 천천히 흐르는 띠 + 보유 상품 페이지로 */
export function OwnedStrip() {
  if (!recent.length) return null
  return (
    <section aria-labelledby="owned-strip-title" className="bg-card overflow-hidden border-y">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-14 sm:flex-row sm:items-end sm:justify-between md:pt-16">
        <div>
          <p className="text-muted-foreground text-xs font-bold tracking-[0.18em]">OWNED ITEMS</p>
          <h2 id="owned-strip-title" className="mt-2 text-2xl font-bold sm:text-3xl">
            보유 상품 {boothItems.length}개
          </h2>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            새얀이 가진 헤어 · 의상은 선물하기 없이 바로 작업할 수 있어요.
          </p>
        </div>
        <Link
          to={routePaths.owned}
          className="text-point shrink-0 text-sm font-semibold underline-offset-4 hover:underline"
        >
          보유 상품 보기 →
        </Link>
      </div>

      {/* 같은 목록을 두 번 이어 붙여 끊김 없이 흐름. 동작 줄이기면 멈추고 옆으로 밀어 볼 수 있음 */}
      <div className="owned-strip relative mt-8 pb-14 md:pb-16" aria-hidden>
        <div className="owned-strip-track flex w-max">
          {[...recent, ...recent].map((b, i) => (
            <span key={`${b.id}-${i}`} className="shrink-0 pr-3 sm:pr-4">
              <img
                src={b.thumb}
                alt=""
                loading="lazy"
                draggable={false}
                className="bg-accent block size-28 rounded-2xl object-cover sm:size-36"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

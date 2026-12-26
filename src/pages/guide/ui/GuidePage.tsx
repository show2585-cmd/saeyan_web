import { Link } from 'react-router-dom'

import { routePaths } from '@/shared/config'
import { cn } from '@/shared/lib'
import { Button, PageTitle } from '@/shared/ui'

import { EventBanner } from './EventBanner'
import { GuideSection } from './GuideSection'
import { PolicySection } from './PolicySection'
import { PriceSection } from './PriceSection'
import { ProcessSection } from './ProcessSection'

/** 위쪽 바로가기: 긴 안내에서 필요한 부분으로 바로 이동 */
const jumps = [
  { id: 'price-title', label: '구성과 가격', pad: 'pr-[15px] pl-[17px]' }, // 글자 모양 때문에 1px 치우쳐 보여 보정 (캡처 측정)
  { id: 'process-title', label: '진행 과정' },
  { id: 'period-title', label: '작업 기간' },
  { id: 'refund-title', label: '환불 정책' },
  { id: 'env-title', label: '작업 환경' },
  { id: 'request-title', label: '요청 방법' },
]

/** 커미션을 맡기기 전에 확인할 것: 가격, 진행 과정, 작업 기간 · 환불, 작업 환경 · 요청 방법 */
export function GuidePage() {
  return (
    <>
      <PageTitle name="안내" />
      <EventBanner />
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-10 md:pt-16 md:pb-14">
        <h1 className="text-4xl font-bold tracking-[-0.03em] sm:text-5xl">커미션 안내</h1>
        <p className="text-muted-foreground mt-4 max-w-xl leading-relaxed">
          BOOTH 아바타를 바탕으로 작업해요. 구성과 가격, 진행 순서, 작업 기간, 환불 정책, 요청 방법을 정리했으니 문의 전에 한 번 읽어 주세요.
        </p>
        <nav aria-label="안내 바로가기" className="mt-8 flex flex-wrap gap-2">
          {jumps.map((j) => (
            <a
              key={j.id}
              href={`#${j.id}`}
              className={cn('bg-card hover:border-point hover:text-point inline-flex h-[38px] items-center rounded-full border px-4 text-sm font-medium transition-colors', j.pad)}
            >
              <span className="pill-text">{j.label}</span>
            </a>
          ))}
        </nav>
      </div>

      <PriceSection />
      <ProcessSection />
      <PolicySection />
      <GuideSection />

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="bg-card flex flex-col items-start justify-between gap-5 rounded-3xl border p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em]">준비가 되셨다면</h2>
            <p className="text-muted-foreground mt-2">원하는 구성을 골라 예상 견적을 먼저 확인해 보세요.</p>
          </div>
          <Button size="lg" className="rounded-full px-6" asChild>
            <Link to={routePaths.contact}>
              <span className="pill-text">견적 내고 문의하기</span>
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}

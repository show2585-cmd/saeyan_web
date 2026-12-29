import { Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

import {
  OPEN_DISCOUNT,
  optionGroups,
  REVIEW_DISCOUNT,
  personalNotes,
  programFeatures,
  setIncludes,
  setNotes,
  sets,
  singleTypes,
  won,
} from '@/entities/commission'
import { routePaths } from '@/shared/config'
import { usePixelSnap } from '@/shared/lib'
import { Button } from '@/shared/ui'

import { SectionHeading } from './SectionHeading'

/** 개인작이 데뷔세트와 같은 가격인지 (같으면 개인작 표에 그렇게 적음) */
const samePrice = sets.debut.list.every((p, i) => sets.personal.list[i]?.price === p.price)

// 문의 버튼 글자: 한글이 125·150% 배율에서 0.7px쯤 위로 떠서 글자 상자를 대문자 높이~기준선으로 잘라 가운데 맞춤 (3배 캡처 측정) 
/** 구성 하나: 제목 · 설명 · 내용 · 아래 문의 버튼. id는 홈 카드가 바로 찾아오는 자리 */
function Plan({
  id,
  title,
  tag,
  lead,
  children,
  action,
}: {
  id: string
  title: string
  tag?: string
  lead: string
  children: React.ReactNode
  action: React.ReactNode
}) {
  const badge = usePixelSnap<HTMLSpanElement>()

  return (
    <section aria-labelledby={id} className="bg-card flex flex-col rounded-3xl border p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <h3 id={id} className="scroll-mt-12 text-2xl font-bold tracking-[-0.02em]">
          {title}
        </h3>
        {tag && (
          <span ref={badge} className="bg-primary text-primary-foreground inline-flex h-[19px] items-center rounded-full px-2.5 text-xs font-semibold"><span className="pill-text">{tag}</span></span>
        )}
      </div>
      <p className="text-muted-foreground mt-2 leading-relaxed">{lead}</p>
      {/* flex-1: 나란히 놓인 구성끼리 문의 버튼이 같은 높이(맨 아래)에 오게 */}
      <div className="mt-6 flex-1">{children}</div>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5">{action}</div>
    </section>
  )
}

/** 가격: 원래 가격과 오픈 할인가, 아래 줄에 후기 약속 시 가격 */
function SalePrice({ price }: { price: number }) {
  const open = price - OPEN_DISCOUNT
  return (
    <span className="flex flex-col items-end tabular-nums">
      <span className="flex items-baseline gap-2 whitespace-nowrap">
        {OPEN_DISCOUNT > 0 && <s className="text-muted-foreground text-sm">{won(price)}</s>}
        <span className="font-heading text-xl font-semibold">{won(open)}</span>
      </span>
      {REVIEW_DISCOUNT > 0 && (
        <span className="text-muted-foreground text-xs whitespace-nowrap">후기 작성 약속 시 {won(open - REVIEW_DISCOUNT)}</span>
      )}
    </span>
  )
}

function Notes({ items }: { items: readonly string[] }) {
  return (
    <ul className="text-muted-foreground mt-5 flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

/** 구성과 가격: 데뷔세트 · 개인작 · 단독 작업 (무엇이 들어 있는지 + 가격), 추가 옵션. 값은 entities/commission/model/pricing.ts */
export function PriceSection() {
  return (
    <section aria-labelledby="price-title" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <SectionHeading id="price-title" icon={Wallet} title="구성과 가격" />

      <div className="mt-8 flex flex-col gap-6">
        <Plan
          id="plan-debut"
          title="데뷔세트"
          tag="추천"
          lead="방송을 바로 시작할 수 있게 성형부터 페이셜, 헤어 · 의상까지 맞춰 드리는 기본 구성이에요."
          action={
            <Button size="lg" className="rounded-full px-6" asChild>
              <Link to={`${routePaths.contact}?kind=debut`}><span className="pill-text">데뷔세트로 문의하기</span></Link>
            </Button>
          }
        >
          <ul className="grid gap-3 md:grid-cols-3">
            {sets.debut.list.map((p) => {
              const f = programFeatures[p.name]
              return (
                <li key={p.name} className="rounded-2xl border p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <b className="text-lg">{p.name}</b>
                    <SalePrice price={p.price} />
                  </div>
                  <div className="mt-3">
                    <ul className="flex flex-col gap-1.5 text-[15px]">
                      {setIncludes.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                      {/* 프로그램마다 다른 것은 색을 다르게 (커미션 페이지와 같게) */}
                      {[f.physics, f.shadow, ...(f.extra ? [f.extra] : []), f.file].map((t) => (
                        <li key={t} className="text-[#1c73a8] dark:text-[#b7dae4]">{t}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ul>
          <Notes items={setNotes} />
        </Plan>

        <div className="grid gap-6 lg:grid-cols-2">
          <Plan
            id="plan-personal"
            title="개인작"
            lead="이미 완성된 1인 한정 아바타예요. 마음에 드는 작품을 골라 헤어 · 의상만 맞추면 돼요."
            action={
              <Button size="lg" className="rounded-full px-6" asChild>
                <Link to={routePaths.works}><span className="pill-text">개인작 보러 가기</span></Link>
              </Button>
            }
          >
            <table className="w-full text-left">
              <caption className="text-muted-foreground mb-2 text-left text-sm">
                {samePrice ? '데뷔세트와 같은 가격 · 프로그램별 물리, 그림자, 제공 파일도 같아요' : '프로그램별 가격'}
              </caption>
              <tbody className="divide-y border-y">
                {sets.personal.list.map((p) => (
                  <tr key={p.name}>
                    <th scope="row" className="py-3 font-medium">{p.name}</th>
                    <td className="py-3"><SalePrice price={p.price} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Notes items={personalNotes} />
          </Plan>

          <Plan
            id="plan-single"
            title="단독 작업"
            lead="필요한 작업만 골라 주문할 수 있어요. 성형 · 페이셜은 FBX 파일로 드려요."
            action={
              <Button size="lg" className="rounded-full px-6" asChild>
                <Link to={`${routePaths.contact}?kind=single`}><span className="pill-text">단독 작업으로 문의하기</span></Link>
              </Button>
            }
          >
            <ul className="divide-y border-t">
              {singleTypes.map((s) => (
                <li key={s.label} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{s.label}</p>
                    <p className="text-muted-foreground mt-0.5 text-sm leading-relaxed">{s.desc}</p>
                  </div>
                  <span className="font-heading shrink-0 text-lg font-semibold tabular-nums">{won(s.price)}</span>
                </li>
              ))}
            </ul>
          </Plan>
        </div>
      </div>

      <h3 className="mt-14 text-xl font-bold tracking-[-0.01em]">추가 옵션</h3>
      <div className="mt-4 divide-y border-y">
        {optionGroups.map((g) => (
          <details key={g.title} className="group">
            <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 font-medium outline-none focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
              {g.title}
              <span
                aria-hidden
                className="border-muted-foreground size-2 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform group-open:-rotate-[135deg]"
              />
            </summary>
            <ul className="flex flex-col pb-4">
              {g.rows.map((r) => (
                <li key={r.name} className="flex items-start justify-between gap-4 py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{r.name}</p>
                    {r.desc && <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed whitespace-pre-line">{r.desc}</p>}
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{g.soon ? '준비중' : won(r.price)}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  )
}

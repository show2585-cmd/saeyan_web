import { useState } from 'react'
import { Wallet } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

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
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui'

import { SectionHeading } from './SectionHeading'

/** 개인작이 데뷔세트와 같은 가격인지 (같으면 개인작 표에 그렇게 적음) */
const samePrice = sets.debut.list.every((p, i) => sets.personal.list[i]?.price === p.price)

// 문의 버튼 글자: 한글이 125·150% 배율에서 0.7px쯤 위로 떠서 글자 상자를 대문자 높이~기준선으로 잘라 가운데 맞춤 (3배 캡처 측정) 
/** 구성 하나: 번호 · 제목 · 설명 · 시작 가격 줄. 누르면 내용과 문의 버튼이 펼쳐짐. id는 홈 줄이 바로 찾아오는 자리 */
function Plan({
  id,
  no,
  title,
  tag,
  lead,
  from,
  sale,
  open,
  onToggle,
  children,
  action,
}: {
  id: string
  no: string
  title: string
  tag?: string
  lead: string
  /** 가장 싼 구성의 원래 가격. sale이면 오픈 할인가를 함께 */
  from: number
  sale?: boolean
  open: boolean
  onToggle: () => void
  children: React.ReactNode
  action: React.ReactNode
}) {
  const off = sale ? OPEN_DISCOUNT : 0
  const accent = no === '01' ? 'text-[#2f93c4] dark:text-[#96d6e2]' : ''

  return (
    <li>
      <h3 id={id} className="scroll-mt-20">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="focus-visible:ring-ring grid w-full grid-cols-[3.25rem_1fr] items-center rounded-md px-1 py-5 text-left outline-none focus-visible:ring-2 sm:grid-cols-[6.25rem_1fr_auto] sm:px-4 sm:py-6"
        >
          <span className={cn('font-heading text-2xl font-bold tabular-nums sm:text-4xl', accent)}>{no}</span>
          <span>
            <span className="flex items-center gap-2">
              <span className="text-lg font-bold">{title}</span>
              {tag && <span className="text-xs font-extrabold text-[#2f93c4] dark:text-[#96d6e2]">{tag}</span>}
            </span>
            <span className="text-muted-foreground mt-1.5 block text-sm leading-relaxed font-normal">{lead}</span>
          </span>
          <span className={cn('col-start-2 mt-2 flex items-center gap-2 whitespace-nowrap sm:col-start-3 sm:mt-0 sm:pl-4', accent)}>
            {off > 0 && <s className="text-muted-foreground text-sm font-normal tabular-nums">{won(from)}</s>}
            <span className="font-heading text-lg font-bold tabular-nums sm:text-xl">{won(from - off)}~</span>
            <span
              aria-hidden
              className={cn('border-muted-foreground ml-1 size-2 shrink-0 border-r-2 border-b-2', open ? '-rotate-[135deg]' : 'rotate-45')}
            />
          </span>
        </button>
      </h3>
      {open && (
        <div className="px-1 pb-8 sm:pr-4 sm:pl-[7.25rem]">
          {children}
          <div className="mt-6 flex flex-wrap items-center gap-3">{action}</div>
        </div>
      )}
    </li>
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
  const { hash } = useLocation()
  // 데뷔세트는 펼친 채로. 홈에서 #plan-…으로 오면 그 줄도 펼침
  const [opened, setOpened] = useState<string[]>(() => ['plan-debut', hash.slice(1)])
  const [seen, setSeen] = useState(hash)
  if (hash !== seen) {
    setSeen(hash)
    setOpened((o) => [...o, hash.slice(1)])
  }
  const row = (id: string) => ({
    id,
    open: opened.includes(id),
    onToggle: () => setOpened((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])),
  })

  return (
    <section aria-labelledby="price-title" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <SectionHeading id="price-title" icon={Wallet} title="구성과 가격" />

      <ul className="mt-8 divide-y border-y">
        <Plan
          {...row('plan-debut')}
          no="01"
          sale
          from={Math.min(...sets.debut.list.map((p) => p.price))}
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

                  <Plan
          {...row('plan-personal')}
          no="02"
          sale
          from={Math.min(...sets.personal.list.map((p) => p.price))}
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
          {...row('plan-single')}
          no="03"
          from={Math.min(...singleTypes.map((s) => s.price))}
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
      </ul>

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

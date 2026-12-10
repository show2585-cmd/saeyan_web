import { Wallet } from 'lucide-react'

import { optionGroups, sets, singleTypes, won } from '@/entities/commission'

import { SectionHeading } from './SectionHeading'

const programs = sets.debut.list.map((p) => p.name)
/** 개인작이 데뷔세트와 같은 가격이면 표를 한 열로 합침 (같은 가격표를 두 번 보여 주지 않음) */
const samePrice = sets.debut.list.every((p, i) => sets.personal.list[i]?.price === p.price)

/** 가격: 데뷔세트 · 개인작(프로그램별), 단독 작업, 추가 옵션. 값은 entities/commission/model/pricing.ts */
export function PriceSection() {
  return (
    <section aria-labelledby="price-title" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
      <SectionHeading id="price-title" icon={Wallet} title="가격" />

      <div className="mt-8 grid gap-14 lg:grid-cols-2">
        <table className="w-full border-y text-left">
          <caption className="sr-only">데뷔세트와 개인작 프로그램별 가격</caption>
          <thead>
            <tr className="text-muted-foreground text-sm">
              <th scope="col" className="py-3 font-normal">프로그램</th>
              {samePrice ? (
                <th scope="col" className="py-3 text-right font-normal">데뷔세트 · 개인작</th>
              ) : (
                <>
                  <th scope="col" className="py-3 text-right font-normal">데뷔세트</th>
                  <th scope="col" className="py-3 text-right font-normal">개인작</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y border-t">
            {programs.map((name, i) => (
              <tr key={name}>
                <th scope="row" className="py-4 font-medium">{name}</th>
                <td className="font-heading py-4 text-right text-lg font-semibold tabular-nums">{won(sets.debut.list[i].price)}</td>
                {!samePrice && (
                  <td className="font-heading py-4 text-right text-lg font-semibold tabular-nums">{won(sets.personal.list[i].price)}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <table className="w-full border-y text-left">
          <caption className="sr-only">단독 작업 가격</caption>
          <thead>
            <tr className="text-muted-foreground text-sm">
              <th scope="col" className="py-3 font-normal">단독 작업</th>
              <th scope="col" className="py-3 text-right font-normal">가격</th>
            </tr>
          </thead>
          <tbody className="divide-y border-t">
            {singleTypes.map((s) => (
              <tr key={s.label}>
                <th scope="row" className="py-4 font-medium">{s.label}</th>
                <td className="font-heading py-4 text-right text-lg font-semibold tabular-nums">{won(s.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{won(r.price)}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  )
}

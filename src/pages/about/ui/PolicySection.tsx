import { CalendarClock, Undo2 } from 'lucide-react'

import { refundNotes, refundRules, workPeriodNotes, workPeriods } from '@/entities/commission'
import { cn } from '@/shared/lib'

import { SectionHeading } from './SectionHeading'

function Notes({ items }: { items: string[] }) {
  return (
    <ul className="text-muted-foreground mt-5 flex flex-col gap-1.5 text-sm leading-relaxed">
      {items.map((n) => (
        <li key={n} className="relative pl-3.5">
          <span aria-hidden className="bg-mint absolute top-[0.6em] left-0 size-1.5 rounded-full" />
          {n}
        </li>
      ))}
    </ul>
  )
}

/** 작업 기간과 환불 정책 */
export function PolicySection() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-5 py-16 md:py-20 lg:grid-cols-2">
      <div aria-labelledby="period-title">
        <SectionHeading id="period-title" icon={CalendarClock} title="작업 기간" />
        <table className="mt-8 w-full border-y text-left">
          <caption className="sr-only">주문 구성별 작업 기간</caption>
          <thead>
            <tr className="text-muted-foreground text-sm">
              <th scope="col" className="py-3 font-normal">주문 구성</th>
              <th scope="col" className="py-3 text-right font-normal">작업 기간</th>
            </tr>
          </thead>
          <tbody className="divide-y border-t">
            {workPeriods.map((p) => (
              <tr key={p.order}>
                <th scope="row" className="py-4 font-medium">{p.order}</th>
                <td className="font-heading py-4 text-right text-lg font-semibold">{p.period}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Notes items={workPeriodNotes} />
      </div>

      <div aria-labelledby="refund-title">
        <SectionHeading id="refund-title" icon={Undo2} title="환불 정책" />
        <table className="mt-8 w-full border-y text-left">
          <caption className="sr-only">진행 단계별 환불 비율</caption>
          <thead>
            <tr className="text-muted-foreground text-sm">
              <th scope="col" className="py-3 font-normal">진행 단계</th>
              <th scope="col" className="py-3 text-right font-normal">환불</th>
            </tr>
          </thead>
          <tbody className="divide-y border-t">
            {refundRules.map((r) => (
              <tr key={r.stage}>
                <th scope="row" className="py-4 font-medium">{r.stage}</th>
                <td
                  className={cn(
                    'font-heading py-4 text-right text-lg font-semibold tabular-nums',
                    r.refund === '불가' && 'text-muted-foreground',
                  )}
                >
                  {r.refund}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Notes items={refundNotes} />
      </div>
    </section>
  )
}

import { Check, Lightbulb, MessageCircleQuestion, Settings2, X } from 'lucide-react'

import { environment, requestTips } from '@/entities/commission'

import { environmentIcons } from './icons'
import { SectionHeading } from './SectionHeading'

/** 작업 환경 · 전달 파일 + 요청 방법 */
export function GuideSection() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-16 md:pb-20 lg:grid-cols-2">
      <div aria-labelledby="env-title">
        <SectionHeading id="env-title" icon={Settings2} title="작업 환경 · 전달 파일" />
        <dl className="mt-8 divide-y border-y">
          {environment.map((e) => {
            const Icon = environmentIcons[e.key]
            return (
              <div key={e.key} className="grid grid-cols-[1.25rem_6.5rem_1fr] items-start gap-3 py-4">
                <Icon aria-hidden className="text-point mt-0.5 size-5" strokeWidth={1.75} />
                <dt className="text-muted-foreground text-sm leading-6">{e.term}</dt>
                <dd className="m-0 text-sm leading-6">{e.desc}</dd>
              </div>
            )
          })}
        </dl>
      </div>

      <div aria-labelledby="request-title">
        <SectionHeading id="request-title" icon={MessageCircleQuestion} title="요청 방법">
          {requestTips.intro}
        </SectionHeading>
        <div className="mt-8 flex flex-col gap-6">
          {requestTips.groups.map((g) => (
            <div key={g.title} className="bg-card rounded-2xl border p-5">
              <h3 className="font-semibold">{g.title}</h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {g.bad.map((t) => (
                  <li key={t} className="text-muted-foreground flex gap-2">
                    <X role="img" aria-label="이렇게 말고" className="text-destructive/80 mt-0.5 size-4 shrink-0" />
                    <span>"{t}"</span>
                  </li>
                ))}
                {g.good.map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check role="img" aria-label="이렇게" className="text-point mt-0.5 size-4 shrink-0" />
                    <span>"{t}"</span>
                  </li>
                ))}
              </ul>
              {g.tip && (
                <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-sm">
                  <Lightbulb aria-hidden className="size-4" />
                  {g.tip}
                </p>
              )}
            </div>
          ))}
          <p className="text-muted-foreground text-sm leading-relaxed">{requestTips.outro}</p>
        </div>
      </div>
    </section>
  )
}

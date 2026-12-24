import { RotateCcw, Route } from 'lucide-react'

import { processSteps } from '@/entities/commission'
import { cn, usePixelSnap } from '@/shared/lib'

import { processIcons } from './icons'
import { SectionHeading } from './SectionHeading'

/** 수정 횟수 알약 (글자가 가운데 오게 픽셀에 맞춤) */
function RevisionBadge({ count }: { count: number }) {
  const badge = usePixelSnap<HTMLSpanElement>()
  return (
    <span ref={badge} className="bg-accent text-point mt-1 inline-flex h-[19px] w-fit items-center gap-1 rounded-full px-2.5 text-xs font-medium">
      <RotateCcw aria-hidden className="size-3" />
      <span className="pill-text">수정 {count}회</span>
    </span>
  )
}

/** 진행 과정: 실제 순서가 있는 단계라 번호를 붙임. 좁은 화면은 세로, 넓은 화면은 가로 타임라인 */
export function ProcessSection() {
  const last = processSteps.length - 1
  return (
    <section className="bg-card border-y" aria-labelledby="process-title">
      <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <SectionHeading id="process-title" icon={Route} title="진행 과정">
          각 단계는 최종 컨펌 후 다음 단계로 넘어가요.
        </SectionHeading>

        <ol className="mt-12 grid lg:grid-cols-7">
          {processSteps.map((step, i) => {
            const Icon = processIcons[step.key]
            const revisions = 'revisions' in step ? step.revisions : undefined
            return (
              <li
                key={step.key}
                className={cn(
                  'relative flex gap-4 lg:flex-col lg:items-center lg:gap-3 lg:px-2 lg:text-center',
                  i !== last && 'pb-8 lg:pb-0',
                )}
              >
                {i !== last && (
                  <>
                    {/* 세로 연결선 */}
                    <span aria-hidden className="bg-border absolute top-12 bottom-0 left-6 w-px lg:hidden" />
                    {/* 가로 연결선 */}
                    <span
                      aria-hidden
                      className="bg-border absolute top-6 left-[calc(50%+1.75rem)] hidden h-px w-[calc(100%-3.5rem)] lg:block"
                    />
                  </>
                )}
                <span
                  className={cn(
                    'bg-background relative grid size-12 shrink-0 place-items-center rounded-full border',
                    (i === 0 || i === last) && 'border-point',
                  )}
                >
                  <Icon aria-hidden className="text-point size-5" strokeWidth={1.75} />
                </span>
                <div className="flex flex-col gap-1 pt-1 lg:items-center lg:pt-0">
                  <span className="text-muted-foreground font-heading text-sm tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                  {revisions && (
                    <RevisionBadge count={revisions} />
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

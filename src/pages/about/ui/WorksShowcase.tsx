import { useState } from 'react'
import { Link } from 'react-router-dom'

import { WorkTile, works, type Work } from '@/entities/work'
import { WorkViewer } from '@/features/view-work'
import { routePaths } from '@/shared/config'

/** 개인작은 크게, 움직이는 옵션 예시(영상 있는 것)는 작게 4개 */
const personal = works.filter((w) => w.kind === 'personal').slice(0, 2)
const examples = works.filter((w) => w.kind === 'example' && w.preview).slice(0, 4)

/** 메인 작업물 미리보기: 넓은 화면은 개인작 2개(큰 칸) + 옵션 예시 2×2 */
export function WorksShowcase() {
  const [opened, setOpened] = useState<Work | null>(null)
  if (!personal.length && !examples.length) return null

  return (
    <section aria-labelledby="showcase-title" className="mx-auto max-w-6xl px-5 py-14 md:py-20">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-xs font-bold tracking-[0.18em]">PORTFOLIO</p>
          <h2 id="showcase-title" className="mt-2 text-2xl font-bold sm:text-3xl">
            최근 작업
          </h2>
        </div>
        <Link
          to={routePaths.works}
          className="text-point shrink-0 text-sm font-semibold underline-offset-4 hover:underline"
        >
          전체 보기 →
        </Link>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-6 lg:grid-rows-2">
        {personal.map((w) => (
          <li key={w.id} className="lg:col-span-2 lg:row-span-2">
            <WorkTile work={w} featured onOpen={setOpened} className="lg:aspect-auto lg:h-full" />
          </li>
        ))}
        {/* 휴대폰은 2칸씩 그대로, 넓은 화면은 오른쪽 2×2 */}
        {examples.map((w) => (
          <li key={w.id}>
            <WorkTile work={w} onOpen={setOpened} />
          </li>
        ))}
      </ul>

      <WorkViewer work={opened} onClose={() => setOpened(null)} />
    </section>
  )
}

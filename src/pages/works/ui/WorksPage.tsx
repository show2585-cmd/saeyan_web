import { useState } from 'react'

import { exampleCategories, works, WorkTile, type Work, type WorkKind } from '@/entities/work'
import { WorkViewer } from '@/features/view-work'
import { PageTitle } from '@/shared/ui'

/** 개인작(세로 4:5)과 연출 예시(가로 4:3)는 비율이 달라 따로 묶음 */
const sections: { value: WorkKind; label: string; desc: string }[] = [
  { value: 'personal', label: '개인작', desc: '성형과 페이셜이 완성된 1인 한정 아바타예요.' },
  { value: 'example', label: '연출 예시', desc: '추가로 넣을 수 있는 효과들이에요.' },
]

export function WorksPage() {
  const [opened, setOpened] = useState<Work | null>(null)
  const groups = sections
    .map((g) => ({ ...g, items: works.filter((w) => w.kind === g.value) }))
    .filter((g) => g.items.length > 0)

  const tiles = (items: Work[]) => (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((w) => (
        <li key={w.id}>
          <WorkTile work={w} onOpen={setOpened} className={w.kind === 'personal' ? 'aspect-[4/5]' : 'aspect-[4/3]'} />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <PageTitle name="포트폴리오" />
      <h1 className="text-4xl font-bold sm:text-5xl">포트폴리오</h1>

      {groups.map((g) => (
        <section key={g.value} className="mt-10" aria-label={g.label}>
          <h2 className="text-xl font-bold tracking-[-0.02em]">{g.label}</h2>
          <p className="text-muted-foreground mt-1 mb-5">{g.desc}</p>
          {g.value === 'example' ? (
            // 연출 예시는 커미션 페이지처럼 주제별로 나눔
            exampleCategories
              .map((c) => ({ c, items: g.items.filter((w) => w.category === c) }))
              .filter((x) => x.items.length > 0)
              .map((x) => (
                <div key={x.c} className="mt-6 first:mt-0">
                  <h3 className="text-muted-foreground mb-3 text-sm font-semibold">{x.c}</h3>
                  {tiles(x.items)}
                </div>
              ))
          ) : (
            tiles(g.items)
          )}
        </section>
      ))}

      <WorkViewer work={opened} onClose={() => setOpened(null)} />
    </div>
  )
}

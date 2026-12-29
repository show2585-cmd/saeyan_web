import { useState } from 'react'

import { exampleCategories, works, WorkTile, type ExampleCategory, type Work, type WorkKind } from '@/entities/work'
import { WorkViewer } from '@/features/view-work'
import { PageTitle } from '@/shared/ui'

/** 작업물(세로 4:5)과 연출 예시(가로 4:3)는 비율이 달라 따로 묶음 */
const sections: { value: WorkKind; label: string; desc: string }[] = [
  { value: 'personal', label: '작업물', desc: '성형과 페이셜이 완성된 1인 한정 아바타예요.' },
  { value: 'commission', label: '의뢰작', desc: '의뢰받아 작업한 아바타예요.' },
  { value: 'example', label: '옵션 예시', desc: '추가로 넣을 수 있는 효과들이에요.' },
]

/** 예시를 아직 준비 중인 옵션. 누르지 않는 빈 칸으로 보여 주고, 같은 id의 작업물이 올라가면 자동으로 빠짐 */
const comingSoon = ([
  { id: 'afk', title: 'AFK', category: '외형 · 연출' },
  { id: 'emotion-pop', title: '이모션 팝', category: '외형 · 연출' },
  { id: 'flow-tear', title: '입체 흐르는 눈물 (자체제작)', category: '표정' },
  { id: 'potatoon', title: 'PotaToon', category: '외형 · 연출' },
] as const satisfies readonly {
  id: string
  title: string
  category: ExampleCategory
}[]).filter((x) => !works.some((w) => w.id === x.id))

export function WorksPage() {
  const [opened, setOpened] = useState<Work | null>(null)
  const groups = sections
    .map((g) => ({ ...g, items: works.filter((w) => w.kind === g.value) }))
    .filter((g) => g.items.length > 0)

  const tiles = (items: Work[], soon: string[] = []) => (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((w) => (
        <li key={w.id}>
          <WorkTile work={w} onOpen={setOpened} className={w.kind === 'example' ? 'aspect-[4/3]' : 'aspect-[4/5]'} />
        </li>
      ))}
      {soon.map((title) => (
        <li key={title}>
          <div className="border-border bg-accent/20 relative flex aspect-[4/3] w-full items-center justify-center rounded-2xl border">
            <span className="text-muted-foreground text-sm font-medium">예시 준비중</span>
            <span className="font-heading text-foreground absolute bottom-3 left-3.5 text-[13px] font-semibold sm:text-base">
              {title}
            </span>
          </div>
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
          <h2 className="text-2xl font-bold">{g.label}</h2>
          <p className="text-muted-foreground mt-1 mb-5">{g.desc}</p>
          {g.value === 'example' ? (
            // 연출 예시는 커미션 페이지처럼 주제별로 나눔
            exampleCategories
              .map((c) => ({
                c,
                items: g.items.filter((w) => w.category === c),
                soon: comingSoon.filter((x) => x.category === c).map((x) => x.title),
              }))
              .filter((x) => x.items.length + x.soon.length > 0)
              .map((x) => (
                <div key={x.c} className="mt-6 first:mt-0">
                  <h3 className="text-muted-foreground mb-3 text-sm font-semibold">{x.c}</h3>
                  {tiles(x.items, x.soon)}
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

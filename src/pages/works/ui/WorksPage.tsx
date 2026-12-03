import { useState } from 'react'

import { works, WorkTile, type Work, type WorkKind } from '@/entities/work'
import { WorkViewer } from '@/features/view-work'
import { cn } from '@/shared/lib'
import { PageTitle } from '@/shared/ui'

const filters: { value: WorkKind | 'all'; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'personal', label: '개인작' },
  { value: 'example', label: '연출 예시' },
]

export function WorksPage() {
  const [filter, setFilter] = useState<WorkKind | 'all'>('all')
  const [opened, setOpened] = useState<Work | null>(null)
  const list = filter === 'all' ? works : works.filter((w) => w.kind === filter)
  const hasOthers = list.some((w) => w.kind !== 'personal')

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <PageTitle name="작업물" />
      <h1 className="text-4xl font-bold sm:text-5xl">작업물</h1>
      <p className="text-muted-foreground mt-4 max-w-xl leading-relaxed">
        개인작은 성형과 페이셜을 마친 상태로 한 분께만 판매해요. 연출 예시는 추가로 넣을 수 있는 효과들이에요.
      </p>

      <div role="radiogroup" aria-label="작업물 분류" className="mt-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            role="radio"
            aria-checked={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'focus-visible:ring-ring rounded-full border px-4 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
              filter === f.value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input text-muted-foreground hover:text-foreground',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((w) => {
          const featured = w.kind === 'personal'
          // 개인작만 남으면 행 높이를 정해 줄 카드가 없어 늘어나는 배치를 쓰지 않음
          const fill = featured && hasOthers
          return (
            <li key={w.id} className={cn(featured && 'col-span-2', fill && 'sm:row-span-2')}>
              <WorkTile work={w} featured={featured} fill={fill} onOpen={setOpened} />
            </li>
          )
        })}
      </ul>

      <WorkViewer work={opened} onClose={() => setOpened(null)} />
    </div>
  )
}

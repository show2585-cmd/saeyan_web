import { works, type WorkStatus } from '@/entities/work'

import { upsertRow, useSave, useTable } from './db'
import { OutfitsSection } from './OutfitsSection'
import { Chip, Loading, Section } from './parts'

const labels: Record<WorkStatus, string> = { available: '판매중', reserved: '예약중', sold: '판매 완료' }
const personal = works.filter((w) => w.kind === 'personal')

export function StatusTab() {
  const rows = useTable('work_status')
  const save = useSave()
  if (!rows.data) return <Loading query={rows} />
  return (
    <div className="grid gap-4">
      <Section title="개인작 판매 상태" hint="누르면 바로 저장돼요. 예약중 · 판매 완료 작품은 문의 양식에서 고를 수 없어요.">
        <ul className="divide-y">
          {personal.map((w) => {
            const now = rows.data.find((r) => r.work_id === w.id)?.status
            return (
              <li key={w.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
                <img src={w.cover} alt="" className="bg-muted size-16 rounded-xl object-cover" />
                <div className="min-w-24 flex-1">
                  <p className="font-bold">{w.title}</p>
                  <p className="text-muted-foreground text-sm">{now ? w.base : '아직 정하지 않음'}</p>
                </div>
                <div className="flex gap-1.5" role="group" aria-label={`${w.title} 판매 상태`}>
                  {(Object.keys(labels) as WorkStatus[]).map((s) => (
                    <Chip key={s} on={now === s} disabled={save.isPending} onClick={() => now !== s && save.mutate(() => upsertRow('work_status', { work_id: w.id, title: w.title, status: s }))}>
                      {labels[s]}
                    </Chip>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      </Section>
      <OutfitsSection />
    </div>
  )
}

import { useState } from 'react'
import { toast } from 'sonner'

import { copyText } from '@/shared/lib'
import { won } from '@/entities/commission'
import { Button, Textarea } from '@/shared/ui'

import { deleteRow, updateRow, useSave, useTable, type InquiryRow } from './db'
import { Chip, DeleteButton, Loading, Section } from './parts'

const labels: Record<InquiryRow['status'], string> = { new: '새 문의', talking: '상담 중', done: '완료' }
const statuses = Object.keys(labels) as InquiryRow['status'][]
const when = (s: string) => new Date(s).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })

async function copy(text: string, done: string) {
  if (await copyText(text)) toast.success(done)
  else toast.error('복사하지 못했어요.')
}

function Inquiry({ r }: { r: InquiryRow }) {
  const save = useSave('저장했어요.')
  const [memo, setMemo] = useState(r.memo)
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          <p className="font-bold break-words">{r.name || '활동명 없음'}</p>
          <p className="text-sm break-words">{r.work} · {won(r.estimate)}</p>
          <p className="text-muted-foreground text-sm">{when(r.created_at)}</p>
        </div>
        <div className="flex gap-1.5" role="group" aria-label={`${r.name || '활동명 없음'} 진행 상태`}>
          {statuses.map((s) => (
            <Chip key={s} on={r.status === s} disabled={save.isPending} onClick={() => r.status !== s && save.mutate(() => updateRow('inquiries', { id: r.id }, { status: s }))}>
              {labels[s]}
            </Chip>
          ))}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        {r.discord ? (
          <>
            <span className="break-all">디스코드 <b>{r.discord}</b></span>
            <Button variant="outline" size="sm" onClick={() => void copy(r.discord, '디스코드 아이디를 복사했어요.')}>아이디 복사</Button>
          </>
        ) : (
          <span className="text-muted-foreground">디스코드 아이디 없음</span>
        )}
      </div>
      <details className="mt-2">
        <summary className="focus-visible:ring-ring w-fit cursor-pointer rounded py-1 text-sm font-semibold outline-none focus-visible:ring-2">내용 · 메모{r.memo && ' (메모 있음)'}</summary>
        <div className="mt-2 grid gap-3">
          <pre className="bg-muted max-h-96 overflow-auto rounded-xl p-3 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap">{r.body}</pre>
          <Button variant="outline" className="w-fit" onClick={() => void copy(r.body, '문의 내용을 복사했어요.')}>내용 복사</Button>
          <Textarea aria-label="메모" placeholder="메모 (손님에게는 안 보여요)" rows={2} value={memo} onChange={(e) => setMemo(e.target.value)} />
          <div className="flex justify-between gap-2">
            <DeleteButton disabled={save.isPending} onDelete={() => save.mutate(() => deleteRow('inquiries', { id: r.id }))} />
            <Button disabled={save.isPending || memo === r.memo} onClick={() => save.mutate(() => updateRow('inquiries', { id: r.id }, { memo }))}>메모 저장</Button>
          </div>
        </div>
      </details>
    </li>
  )
}

export function InquiriesTab() {
  const rows = useTable('inquiries', ['-created_at'])
  const [show, setShow] = useState<InquiryRow['status'] | null>(null)
  if (!rows.data) return <Loading query={rows} />
  const list = rows.data.filter((r) => !show || r.status === show)
  return (
    <Section
      title="문의"
      hint="손님이 문의 양식을 복사하면 여기에 저장돼요. 복사만 하고 디스코드로 보내지 않은 문의도 있어요. 6개월이 지나면 자동으로 지워져요."
      action={<Button variant="outline" disabled={rows.isFetching} onClick={() => void rows.refetch()}>새로고침</Button>}
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Chip on={!show} onClick={() => setShow(null)}>전체 {rows.data.length}</Chip>
        {statuses.map((s) => <Chip key={s} on={show === s} onClick={() => setShow(s)}>{labels[s]} {rows.data.filter((r) => r.status === s).length}</Chip>)}
      </div>
      <ul className="divide-y">{list.map((r) => <Inquiry key={r.id} r={r} />)}</ul>
      {!list.length && <p className="text-muted-foreground py-8 text-center text-sm">{show ? '해당하는 문의가 없어요.' : '아직 들어온 문의가 없어요.'}</p>}
    </Section>
  )
}

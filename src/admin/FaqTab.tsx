import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { useState } from 'react'

import { Button, Dialog, DialogContent, DialogTitle, Input, Textarea } from '@/shared/ui'

import { deleteRow, insertRow, updateRow, useSave, useTable, type FaqRow } from './db'
import { Chip, DeleteButton, Field, Loading, Section, Toggle } from './parts'
import { useDragSort } from './useDragSort'
import { splitWords } from './words'

const links = [
  { value: null, label: '없음' },
  { value: 'owned', label: '보유 상품 링크' },
  { value: 'markets', label: '신청 사이트 버튼' },
] as const

function FaqForm({ row, last, onClose }: { row: FaqRow | null; last: number; onClose: () => void }) {
  const save = useSave()
  const [f, setF] = useState({
    question: row?.question ?? '',
    answer: row?.answer ?? '',
    link: row?.link ?? null,
    bot: row ? row.keywords !== null : true,
    words: row?.keywords?.join(', ') ?? '',
  })
  const submit = () => {
    const data = {
      question: f.question.trim(),
      answer: f.answer.trim(),
      link: f.link,
      keywords: f.bot ? splitWords(f.words) : null,
    }
    save.mutate(() => (row ? updateRow('faqs', { id: row.id }, data) : insertRow('faqs', { ...data, sort_order: last + 10 })), { onSuccess: onClose })
  }
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="질문"><Input required value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} className="h-10" /></Field>
      <Field label="답"><Textarea required rows={6} value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} /></Field>
      <div className="grid gap-1.5 text-sm">
        <span className="font-semibold">답 아래에 붙일 것</span>
        <div className="flex flex-wrap gap-1.5">
          {links.map((l) => <Chip key={l.label} on={f.link === l.value} onClick={() => setF({ ...f, link: l.value })}>{l.label}</Chip>)}
        </div>
      </div>
      <Toggle on={f.bot} onChange={(bot) => setF({ ...f, bot })} label="챗봇도 이 답을 씀" />
      {f.bot && (
        <Field label="챗봇이 알아들을 말" hint="쉼표로 나눠 두세 개 적어 주세요. 비우면 질문과 거의 똑같이 물어야 찾아요.">
          <Input value={f.words} placeholder="해외, 외국" onChange={(e) => setF({ ...f, words: e.target.value })} className="h-10" />
        </Field>
      )}
      <div className="flex justify-between gap-2">
        {row ? <DeleteButton disabled={save.isPending} onDelete={() => save.mutate(() => deleteRow('faqs', { id: row.id }), { onSuccess: onClose })} /> : <span />}
        <Button disabled={save.isPending}>저장</Button>
      </div>
    </form>
  )
}

export function FaqTab() {
  const rows = useTable('faqs', ['sort_order', 'id'])
  const save = useSave()
  const drag = useDragSort()
  const [editing, setEditing] = useState<FaqRow | 'new' | null>(null)
  /** 저장이 끝날 때까지 보여 줄 새 순서. 없으면 놓자마자 원래 자리로 튀었다가 옮겨짐 */
  const [moved, setMoved] = useState<FaqRow[] | null>(null)
  if (!rows.data) return <Loading query={rows} />
  const list = moved ?? rows.data
  const move = (from: number, to: number) => {
    const next = [...list]
    const [x] = next.splice(from, 1)
    next.splice(to, 0, x)
    setMoved(next)
    save.mutate(
      () =>
        Promise.all(next.flatMap((r, n) => (r.sort_order === (n + 1) * 10 ? [] : [updateRow('faqs', { id: r.id }, { sort_order: (n + 1) * 10 })]))),
      { onSettled: () => setMoved(null) },
    )
  }
  return (
    <Section title="Q&A" hint="문의 페이지와 챗봇에 나와요. 왼쪽 손잡이를 끌면 순서가 바뀌고 바로 저장돼요." action={<Button onClick={() => setEditing('new')}>질문 추가</Button>}>
      <ul className="divide-y">
        {list.map((r, i) => (
          <li key={r.id} style={drag.style('faqs', i)} className={`flex items-center gap-2 py-3 first:pt-0 last:pb-0 sm:gap-3 ${drag.isDragging('faqs', i) ? 'bg-card shadow-lg' : ''}`}>
            <div className="flex flex-col items-center">
              {/* 키보드로는 아래 화살표 버튼을 씀 */}
              <span
                title="끌어서 순서 바꾸기"
                onPointerDown={(e) => !save.isPending && list.length > 1 && drag.start(e, 'faqs', i, move)}
                className="text-muted-foreground hover:bg-muted grid size-9 cursor-grab touch-none place-items-center rounded-lg select-none active:cursor-grabbing sm:size-7"
              >
                <GripVertical aria-hidden className="size-4" />
              </span>
              <Button variant="ghost" size="icon-sm" aria-label="위로" disabled={!i || save.isPending} onClick={() => move(i, i - 1)}><ArrowUp /></Button>
              <Button variant="ghost" size="icon-sm" aria-label="아래로" disabled={i === list.length - 1 || save.isPending} onClick={() => move(i, i + 1)}><ArrowDown /></Button>
            </div>
            <button type="button" onClick={() => setEditing(r)} className={`min-w-0 flex-1 text-left ${r.visible ? '' : 'opacity-50'}`}>
              <p className="font-semibold">{r.question}</p>
              <p className="text-muted-foreground line-clamp-2 text-sm">{r.answer}</p>
            </button>
            <Toggle on={r.visible} disabled={save.isPending} label={r.visible ? '보임' : '숨김'} onChange={(visible) => save.mutate(() => updateRow('faqs', { id: r.id }, { visible }))} />
          </li>
        ))}
      </ul>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent aria-describedby={undefined} className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-lg">
          <DialogTitle>{editing === 'new' ? '질문 추가' : '질문 고치기'}</DialogTitle>
          {editing && <FaqForm row={editing === 'new' ? null : editing} last={Math.max(0, ...list.map((r) => r.sort_order))} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </Section>
  )
}

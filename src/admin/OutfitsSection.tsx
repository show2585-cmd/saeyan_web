import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { boothTabs, type BoothTab } from '@/entities/booth-item'
import { works, type Work } from '@/entities/work'
import { searchText } from '@/shared/lib'
import { Button, Dialog, DialogContent, DialogTitle, Input } from '@/shared/ui'

import { deleteRow, insertRow, updateRow, useSave, useTable, type ItemRow, type OutfitRow } from './db'
import { Chip, DeleteButton, Field, Loading, Section } from './parts'

const personal = works.filter((w) => w.kind === 'personal')
const kinds = boothTabs.filter((t): t is { value: BoothTab; label: string } => t.value !== 'all')

interface Editing {
  work: Work
  /** 없으면 새로 추가 */
  row?: OutfitRow
  /** 새로 추가할 때 미리 적어 둘 이름 */
  name: string
}

function OutfitForm({ work, row, name: firstName, items, onClose }: Editing & { items: ItemRow[]; onClose: () => void }) {
  const save = useSave()
  const [name, setName] = useState(firstName)
  // 보유 상품에서 지운 상품은 저장할 때 함께 빠짐
  const [ids, setIds] = useState(() => (row?.item_ids ?? []).filter((id) => items.some((i) => i.id === id)))
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<BoothTab | null>(null)
  const word = searchText(q)
  const list = items.filter(
    (r) => r.visible && !ids.includes(r.id) && (!kind || r.tabs.includes(kind)) && (!word || searchText(`${r.name} ${r.shop} ${r.id}`).includes(word)),
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return void toast.error('구성 이름을 적어 주세요.')
    if (!ids.length) return void toast.error('상품을 하나 이상 골라 주세요.')
    const patch = { name: name.trim(), item_ids: ids }
    save.mutate(() => (row ? updateRow('work_outfits', { id: row.id }, patch) : insertRow('work_outfits', { work_id: work.id, ...patch })), { onSuccess: onClose })
  }

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-4">
      <Field label="구성 이름" hint="손님에게 보여요. 예: 예시 1, 기모노">
        <Input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className="h-10" />
      </Field>

      <div className="grid gap-2 text-sm">
        <p className="font-semibold">고른 상품 {ids.length}개</p>
        {ids.length ? (
          <ul className="divide-y rounded-xl border px-3">
            {ids.map((id) => {
              const r = items.find((i) => i.id === id)!
              return (
                <li key={id} className="flex items-center gap-3 py-2">
                  <img src={r.thumb} alt="" className="bg-muted size-10 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{r.name}</span>
                    {!r.visible && <span className="text-destructive block text-xs">숨긴 상품이라 사이트에는 안 나와요</span>}
                  </span>
                  <Button type="button" variant="outline" aria-label={`${r.name} 빼기`} onClick={() => setIds(ids.filter((x) => x !== id))}>빼기</Button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-muted-foreground">아래에서 상품을 눌러 추가해 주세요.</p>
        )}
      </div>

      <div className="grid gap-2">
        <Input
          type="search"
          aria-label="보유 상품 찾기"
          placeholder="보유 상품 이름, 상점, 상품 번호로 찾기"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          className="h-10"
        />
        <div className="flex flex-wrap gap-1.5">
          {kinds.map((k) => <Chip key={k.value} on={kind === k.value} onClick={() => setKind(kind === k.value ? null : k.value)}>{k.label}</Chip>)}
        </div>
        <ul className="h-60 divide-y overflow-y-auto rounded-xl border px-3">
          {list.map((r) => (
            <li key={r.id}>
              <button type="button" aria-label={`${r.name} 추가`} onClick={() => setIds([...ids, r.id])} className="flex w-full items-center gap-3 py-2 text-left text-sm">
                <img src={r.thumb} alt="" loading="lazy" className="bg-muted size-10 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{r.name}</span>
                  <span className="text-muted-foreground block truncate text-xs">{r.shop}</span>
                </span>
                <span aria-hidden className="text-lg font-bold">+</span>
              </button>
            </li>
          ))}
          {!list.length && <li className="text-muted-foreground py-8 text-center text-sm">찾는 상품이 없어요. 보유 상품 탭에서 먼저 추가해 주세요.</li>}
        </ul>
      </div>

      <div className="flex justify-between gap-2">
        {row ? <DeleteButton disabled={save.isPending} onDelete={() => save.mutate(() => deleteRow('work_outfits', { id: row.id }), { onSuccess: onClose })} /> : <span />}
        <Button disabled={save.isPending}>저장</Button>
      </div>
    </form>
  )
}

/** 개인작 예시 구성: 작품 사진에 쓴 보유 상품 묶음. 작품 상세와 문의 양식에 나옴 */
export function OutfitsSection() {
  const outfits = useTable('work_outfits', ['id'])
  const items = useTable('booth_items', ['-released', 'sort_order'])
  const [editing, setEditing] = useState<Editing | null>(null)

  return (
    <Section title="개인작 예시 구성" hint="작품 영상에 쓴 상품이에요. 작품 상세에 나오고, 문의 양식에서 한 번에 담을 수 있어요.">
      {!outfits.data || !items.data ? (
        <Loading query={outfits.error ? outfits : items} />
      ) : (
        <ul className="divide-y">
          {personal.map((w) => {
            const rows = outfits.data.filter((r) => r.work_id === w.id)
            return (
              <li key={w.id} className="grid gap-3 py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold">{w.title} <span className="text-muted-foreground text-sm font-normal">{w.base}</span></p>
                  <Button variant="outline" aria-label={`${w.title} 구성 추가`} onClick={() => setEditing({ work: w, name: `예시 ${rows.length + 1}` })}>구성 추가</Button>
                </div>
                {rows.map((row) => {
                  const found = row.item_ids.map((id) => items.data.find((i) => i.id === id)).filter((i) => i !== undefined)
                  return (
                    <button
                      key={row.id}
                      type="button"
                      aria-label={`${w.title} ${row.name} 고치기`}
                      onClick={() => setEditing({ work: w, row, name: row.name })}
                      className="hover:bg-muted focus-visible:ring-ring grid gap-2 rounded-xl border p-3 text-left outline-none focus-visible:ring-2"
                    >
                      <span className="text-sm font-semibold">{row.name} <span className="text-muted-foreground font-normal">상품 {found.length}개</span></span>
                      <span className="flex flex-wrap gap-1.5">
                        {found.map((i) => <img key={i.id} src={i.thumb} alt={i.name} title={i.name} className={`bg-muted size-11 rounded-lg object-cover ${i.visible ? '' : 'opacity-40'}`} />)}
                      </span>
                    </button>
                  )
                })}
                {!rows.length && <p className="text-muted-foreground text-sm">아직 등록한 구성이 없어요.</p>}
              </li>
            )
          })}
        </ul>
      )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent aria-describedby={undefined} className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-xl">
          <DialogTitle>{editing?.work.title} 예시 구성 {editing?.row ? '고치기' : '추가'}</DialogTitle>
          {editing && items.data && <OutfitForm {...editing} items={items.data} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </Section>
  )
}

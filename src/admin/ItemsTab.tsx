import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { boothTabs, type BoothTab } from '@/entities/booth-item'
import { cn, searchText } from '@/shared/lib'
import { Button, Dialog, DialogContent, DialogTitle, Input } from '@/shared/ui'

import { avatarNameOf, findAvatars, type BoothText } from './avatars'
import { db, deleteRow, insertRow, updateRow, useSave, useTable, type ItemRow } from './db'
import { cleanName, plainText } from './names'
import { findNote } from './notes'
import { Chip, DeleteButton, Field, Loading, Section, Toggle } from './parts'
import { splitWords } from './words'

const kinds = boothTabs.filter((t): t is { value: BoothTab; label: string } => t.value !== 'all')

/** BOOTH · EDEN · VTYLE 상품 링크(또는 BOOTH 번호) → DB의 id */
function idOf(text: string): string {
  const eden = text.match(/eden-world\.net\/(?:[a-z-]+\/)?market\/(\d+)/i)
  if (eden) return `eden:${eden[1]}`
  const vtyle = text.match(/shop\.vtyle\.com\/(?:[a-z-]+\/)?products\/(\d+)/i)
  if (vtyle) return `vtyle:${vtyle[1]}`
  return text.match(/booth\.pm\/(?:[a-z-]+\/)?items\/(\d+)/i)?.[1] ?? text.trim().match(/^\d{4,}$/)?.[0] ?? ''
}

async function fetchBooth(id: string): Promise<Partial<ItemRow> & { text?: BoothText }> {
  const { data } = await db!.auth.getSession()
  const res = await fetch(`/api/booth-item?id=${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${data.session?.access_token}` } })
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new Error(body?.error ?? '상품 정보를 못 받았어요.')
  return body
}

const empty: ItemRow = { id: '', name: '', shop: '', thumb: '', released: '', tabs: [], avatars: [], avatar_count: 0, free: false, all_avatars: false, note: null, visible: true, sort_order: 0 }

function ItemForm({ row, all, onClose }: { row: ItemRow | null; all: ItemRow[]; onClose: () => void }) {
  const save = useSave()
  const [f, setF] = useState<ItemRow>(row ?? empty)
  const [link, setLink] = useState('')
  const [extra, setExtra] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<ItemRow>) => setF((x) => ({ ...x, ...patch }))
  const names = useMemo(() => [...new Set([...all.flatMap((r) => r.avatars), ...f.avatars])].sort((a, b) => a.localeCompare(b, 'ko')), [all, f.avatars])
  // 아바타를 더하고 빼면 대응 수도 같이 맞춤. 따로 적은 수(이름을 다 안 적은 상품)는 그 차이를 지킴
  const setAvatars = (avatars: string[]) => set({ avatars, avatar_count: Math.max(avatars.length, f.avatar_count + avatars.length - f.avatars.length) })

  const load = async () => {
    const id = idOf(link)
    if (!id) return toast.error('BOOTH, EDEN, VTYLE 상품 링크를 넣어 주세요.')
    if (all.some((r) => r.id === id)) return toast.error('이미 목록에 있는 상품이에요.')
    set({ id })
    setBusy(true)
    try {
      const { text, ...info } = await fetchBooth(id)
      // 아바타 상품의 글에는 다른 아바타 이름이 섞여 있어 옷 · 헤어 등에서만 찾음
      const found = text && !info.tabs?.includes('avatar') ? findAvatars(text, all) : { avatars: [], count: 0 }
      const note = text ? findNote(text) : ''
      set({ ...info, name: avatarNameOf(id) || cleanName(info.name ?? ''), shop: plainText(info.shop ?? ''), avatars: found.avatars, avatar_count: found.count, note: note || null })
      if (note) toast.warning(`주의 표시에 '${note}' 문구를 넣었어요. 상품 페이지의 이용 조건을 확인해 주세요.`)
      else if (text && !text.terms && (text.hasTerms || info.tabs?.includes('avatar'))) toast.info('이용 규약 파일을 못 읽었어요. 주의 표시가 필요한지 직접 확인해 주세요.')
      if (!found.avatars.length) toast.success('불러왔어요. 이름과 분류, 대응 아바타를 확인해 주세요.')
      else if (found.count > found.avatars.length) toast.warning(`대응 ${found.count}개 중 ${found.avatars.length}개를 찾았어요. 나머지는 직접 골라 주세요.`)
      else toast.success(`불러왔어요. 대응 아바타 ${found.avatars.length}개도 골라 뒀으니 확인해 주세요.`)
    } catch (e) {
      toast.error((e as Error).message)
    }
    setBusy(false)
  }
  const submit = () => {
    if (!f.id) return toast.error('상품 링크를 먼저 넣어 주세요.')
    if (!f.tabs.length) return toast.error('분류를 하나 이상 골라 주세요.')
    const { id, ...rest } = { ...f, name: f.name.trim(), shop: f.shop.trim(), thumb: f.thumb.trim(), note: f.note?.trim() || null }
    save.mutate(() => (row ? updateRow('booth_items', { id }, rest) : insertRow('booth_items', { id, ...rest })), { onSuccess: onClose })
  }

  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
      {!row && (
        <div className="bg-muted grid gap-2 rounded-xl p-3">
          <Field label="상품 링크" hint={f.id ? `상품 번호: ${f.id}` : 'BOOTH · EDEN · VTYLE 링크를 넣으면 이름 · 상점 · 사진 · 출시일 · 대응 아바타 · 주의 표시를 자동으로 채워요.'}>
            <Input value={link} placeholder="https://booth.pm/ko/items/…" onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void load() } }} className="bg-background h-10" />
          </Field>
          <Button type="button" variant="outline" disabled={busy} onClick={() => void load()}>{busy ? '불러오는 중…' : '불러오기'}</Button>
        </div>
      )}
      <div className="flex gap-3">
        {f.thumb && <img src={f.thumb} alt="" className="bg-muted size-24 rounded-xl object-cover" />}
        <div className="grid min-w-0 flex-1 gap-3">
          <Field label="이름"><Input required value={f.name} onChange={(e) => set({ name: e.target.value })} className="h-10" /></Field>
          <Field label="상점"><Input required value={f.shop} onChange={(e) => set({ shop: e.target.value })} className="h-10" /></Field>
        </div>
      </div>
      <Field label="사진 주소"><Input required value={f.thumb} onChange={(e) => set({ thumb: e.target.value })} pattern="(https://|/).+" title="https:// 로 시작하는 주소" className="h-10" /></Field>
      <Field label="출시일" hint="최신순 정렬에만 써요."><Input required type="date" value={f.released} onChange={(e) => set({ released: e.target.value })} className="h-10 w-44" /></Field>
      <div className="grid gap-1.5 text-sm">
        <span className="font-semibold">분류</span>
        <div className="flex flex-wrap gap-1.5">
          {kinds.map((k) => <Chip key={k.value} on={f.tabs.includes(k.value)} onClick={() => set({ tabs: f.tabs.includes(k.value) ? f.tabs.filter((t) => t !== k.value) : [...f.tabs, k.value] })}>{k.label}</Chip>)}
        </div>
      </div>
      <div className="grid gap-1.5 text-sm">
        <span className="font-semibold">대응 아바타 <span className="text-muted-foreground font-normal">{f.avatars.length}개 고름</span></span>
        <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-xl border p-2">
          {names.map((n) => <Chip key={n} on={f.avatars.includes(n)} onClick={() => setAvatars(f.avatars.includes(n) ? f.avatars.filter((a) => a !== n) : [...f.avatars, n])}>{n}</Chip>)}
        </div>
        <div className="flex gap-2">
          <Input aria-label="목록에 없는 아바타" placeholder="목록에 없는 아바타 (쉼표로 여러 개)" value={extra} onChange={(e) => setExtra(e.target.value)} className="h-9" />
          <Button type="button" variant="outline" className="h-9" onClick={() => { setAvatars([...new Set([...f.avatars, ...splitWords(extra)])]); setExtra('') }}>추가</Button>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Field label="대응 수"><Input type="number" min={0} value={f.avatar_count} onChange={(e) => set({ avatar_count: Math.max(0, Math.trunc(Number(e.target.value))) })} className="h-9 w-24" /></Field>
        <Toggle on={f.all_avatars} onChange={(all_avatars) => set({ all_avatars })} label="모든 아바타에 사용" />
        <Toggle on={f.free} onChange={(free) => set({ free })} label="무료" />
        <Toggle on={f.visible} onChange={(visible) => set({ visible })} label="사이트에 보임" />
      </div>
      <Field label="주의 표시" hint="사진 위에 작게 나와요. 예: 방송 전 연락"><Input value={f.note ?? ''} onChange={(e) => set({ note: e.target.value })} className="h-10" /></Field>
      <div className="flex justify-between gap-2">
        {row ? <DeleteButton disabled={save.isPending} onDelete={() => save.mutate(() => deleteRow('booth_items', { id: row.id }), { onSuccess: onClose })} /> : <span />}
        <Button disabled={save.isPending || busy}>저장</Button>
      </div>
    </form>
  )
}

export function ItemsTab() {
  const rows = useTable('booth_items', ['-released', 'sort_order'])
  const save = useSave()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<BoothTab | null>(null)
  const [editing, setEditing] = useState<ItemRow | 'new' | null>(null)
  if (!rows.data) return <Loading query={rows} />
  const word = searchText(q)
  const list = rows.data.filter((r) => (!kind || r.tabs.includes(kind)) && (!word || searchText(`${r.name} ${r.shop} ${r.id}`).includes(word)))
  return (
    <Section title={`보유 상품 ${rows.data.length}개`} action={<Button onClick={() => setEditing('new')}>상품 추가</Button>}>
      <div className="mb-3 grid gap-2">
        <Input type="search" aria-label="상품 찾기" placeholder="이름, 상점, 상품 번호로 찾기" value={q} onChange={(e) => setQ(e.target.value)} className="h-10" />
        <div className="flex flex-wrap gap-1.5">
          {kinds.map((k) => <Chip key={k.value} on={kind === k.value} onClick={() => setKind(kind === k.value ? null : k.value)}>{k.label}</Chip>)}
        </div>
      </div>
      <ul className="divide-y">
        {list.map((r) => (
          <li key={r.id} className="flex items-center gap-3 py-2.5">
            <button type="button" onClick={() => setEditing(r)} className={cn('flex min-w-0 flex-1 items-center gap-3 text-left', !r.visible && 'opacity-50')}>
              <img src={r.thumb} alt="" loading="lazy" className="bg-muted size-12 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{r.name}</span>
                <span className="text-muted-foreground block truncate text-sm">{r.shop} · {r.tabs.map((t) => kinds.find((k) => k.value === t)?.label).join(', ')} · {r.released}</span>
              </span>
            </button>
            <Toggle on={r.visible} disabled={save.isPending} label={r.visible ? '보임' : '숨김'} onChange={(visible) => save.mutate(() => updateRow('booth_items', { id: r.id }, { visible }))} />
          </li>
        ))}
      </ul>
      {!list.length && <p className="text-muted-foreground py-8 text-center text-sm">찾는 상품이 없어요.</p>}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent aria-describedby={undefined} className="max-h-[90dvh] overflow-y-auto p-5 sm:max-w-xl">
          <DialogTitle>{editing === 'new' ? '상품 추가' : '상품 고치기'}</DialogTitle>
          {editing && <ItemForm row={editing === 'new' ? null : editing} all={rows.data} onClose={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </Section>
  )
}

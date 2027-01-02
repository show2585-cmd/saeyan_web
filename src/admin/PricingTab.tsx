import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Button, Dialog, DialogContent, DialogTitle, Input, Textarea } from '@/shared/ui'

import { insertRow, updateRow, useSave, useTable, type GroupRow, type OptionRow, type TableName } from './db'
import { Field, Loading, Money, Section, Toggle } from './parts'
import { useDragSort } from './useDragSort'

interface Change {
  table: TableName
  key: Record<string, unknown>
  patch: Record<string, unknown>
}
const kindLabel = { debut: '데뷔세트', personal: '개인작' } as const

function NewOption({ group, last, onClose }: { group: GroupRow; last: number; onClose: () => void }) {
  const save = useSave()
  const [f, setF] = useState({ name: '', description: '', price: 0 })
  const submit = () =>
    save.mutate(
      () => insertRow('commission_options', { name: f.name.trim(), group_title: group.title, description: f.description.trim() || null, price: f.price, sort_order: last + 1 }),
      { onSuccess: onClose },
    )
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <Field label="이름" hint="나중에 여기서 바꿀 수 없어요. '(아바타당 1개)'처럼 '당 1개'가 들어가면 하나만 고를 수 있어요.">
        <Input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="h-10" />
      </Field>
      <Field label="설명"><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <div className="grid gap-1.5 text-sm"><span className="font-semibold">가격</span><Money label="가격" value={f.price} onChange={(price) => setF({ ...f, price })} /></div>
      <Button disabled={save.isPending || !f.price}>추가</Button>
    </form>
  )
}

export function PricingTab() {
  const settings = useTable('commission_settings')
  const sets = useTable('commission_sets')
  const singles = useTable('commission_singles', ['sort_order'])
  const groups = useTable('commission_option_groups', ['sort_order'])
  const options = useTable('commission_options', ['sort_order'])
  const save = useSave()
  const drag = useDragSort()
  const [draft, setDraft] = useState<Record<string, Change>>({})
  const [adding, setAdding] = useState<GroupRow | null>(null)
  const count = Object.keys(draft).length

  // 저장 안 한 내용이 있으면 창을 닫기 전에 물어봄
  useEffect(() => {
    if (!count) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [count])

  const failed = [settings, sets, singles, groups, options].find((x) => !x.data)
  if (!settings.data || !sets.data || !singles.data || !groups.data || !options.data) return <Loading query={failed!} />

  /** 고치는 중인 값과, 값을 바꾸는 함수. 원래 값으로 되돌리면 바뀐 목록에서 빠짐 */
  const edit = <R extends object, K extends keyof R & string>(table: TableName, key: Record<string, unknown>, row: R, field: K) => {
    const id = `${table}:${Object.values(key).join('/')}`
    const patch = draft[id]?.patch
    const changed = !!patch && field in patch
    return {
      changed,
      value: (changed ? patch[field] : row[field]) as R[K],
      onChange: (v: R[K]) =>
        setDraft((d) => {
          const next = { ...d[id]?.patch, [field]: v }
          if (v === row[field]) delete next[field]
          const rest = { ...d }
          delete rest[id]
          return Object.keys(next).length ? { ...rest, [id]: { table, key, patch: next } } : rest
        }),
    }
  }

  const s = settings.data[0]
  const open = edit('commission_settings', { id: true }, s, 'open_discount')
  const review = edit('commission_settings', { id: true }, s, 'review_discount')
  const setRows = sets.data.map((r) => {
    const key = { kind: r.kind, program: r.program }
    return { r, price: edit('commission_sets', key, r, 'price'), artmug: edit('commission_sets', key, r, 'artmug_price') }
  })
  const singleRows = singles.data.map((r) => ({
    r,
    price: edit('commission_singles', { label: r.label }, r, 'price'),
    artmug: r.artmug_price === null ? null : edit('commission_singles', { label: r.label }, r as typeof r & { artmug_price: number }, 'artmug_price'),
  }))

  const submit = () => {
    const prices = [...setRows, ...singleRows].flatMap((x) => [x.price.value, ...(x.artmug ? [x.artmug.value] : [])])
    if (prices.some((p) => p <= 0)) return toast.error('세트와 단독 작업 가격은 0원으로 둘 수 없어요.')
    if (open.value + review.value >= Math.min(...setRows.flatMap((x) => [x.price.value, x.artmug.value]))) return toast.error('할인이 세트 가격보다 커요.')
    const list = Object.values(draft)
    save.mutate(() => Promise.all(list.map((c) => updateRow(c.table, c.key, c.patch))), { onSuccess: () => setDraft({}) })
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <Section title="할인" hint="끝나면 0으로 두세요. 가격 표시와 견적에서 함께 빠져요.">
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <div className="grid gap-1.5 text-sm"><span className="font-semibold">오픈 할인 (데뷔세트 · 개인작)</span><Money label="오픈 할인" {...open} /></div>
          <div className="grid gap-1.5 text-sm"><span className="font-semibold">후기 할인 (10만 원 이상, 5만 원 이상은 절반)</span><Money label="후기 할인" {...review} /></div>
        </div>
      </Section>

      <Section title="세트 · 단독 작업" hint="이 사이트와 아트머그 커미션 페이지 가격을 따로 정해요.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-muted-foreground text-left"><th className="pb-2 font-medium">작업</th><th className="pb-2 font-medium">이 사이트</th><th className="pb-2 font-medium">아트머그</th></tr></thead>
            <tbody>
              {(['debut', 'personal'] as const).flatMap((kind) =>
                ['VSF', 'Meligo', 'Warudo'].flatMap((p) => setRows.filter((x) => x.r.kind === kind && x.r.program === p)).map(({ r, price, artmug }) => {
                  const name = `${kindLabel[kind]} ${r.program}`
                  return <tr key={name} className="border-t"><td className="py-2 pr-3 font-semibold whitespace-nowrap">{name}</td><td className="py-2 pr-3"><Money label={`${name} 이 사이트 가격`} {...price} /></td><td className="py-2"><Money label={`${name} 아트머그 가격`} {...artmug} /></td></tr>
                }),
              )}
              {singleRows.map(({ r, price, artmug }) => (
                <tr key={r.label} className="border-t"><td className="py-2 pr-3 font-semibold whitespace-nowrap">{r.label}</td><td className="py-2 pr-3"><Money label={`${r.label} 이 사이트 가격`} {...price} /></td><td className="py-2">{artmug ? <Money label={`${r.label} 아트머그 가격`} {...artmug} /> : <span className="text-muted-foreground">추가 옵션 가격과 같음</span>}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {groups.data.map((g) => {
        const soon = edit('commission_option_groups', { title: g.title }, g, 'soon')
        const visible = edit('commission_option_groups', { title: g.title }, g, 'visible')
        const order = (o: OptionRow) => edit('commission_options', { name: o.name }, o, 'sort_order')
        const list = options.data.filter((o) => o.group_title === g.title).sort((a, b) => order(a).value - order(b).value)
        /** 묶음 안에서 from번째를 to번째로 옮기고 번호를 0부터 다시 매김. 다른 칸처럼 저장을 눌러야 반영됨 */
        const move = (from: number, to: number) => {
          const next = [...list]
          const [x] = next.splice(from, 1)
          next.splice(to, 0, x)
          next.forEach((o, n) => order(o).onChange(n))
        }
        return (
          <Section
            key={g.title}
            title={g.title}
            action={
              <div className="flex flex-wrap items-center gap-4">
                <Toggle on={soon.value} onChange={soon.onChange} label="준비중" />
                <Toggle on={visible.value} onChange={visible.onChange} label={visible.value ? '보임' : '숨김'} />
                <Button variant="outline" onClick={() => setAdding(g)}>옵션 추가</Button>
              </div>
            }
          >
            <ul className={`divide-y ${visible.value ? '' : 'opacity-50'}`}>
              {list.map((o, i) => {
                const key = { name: o.name }
                const price = edit('commission_options', key, o, 'price')
                const desc = edit('commission_options', key, o, 'description')
                const shown = edit('commission_options', key, o, 'visible')
                return (
                  <li key={o.name} style={drag.style(g.title, i)} className={`grid gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[auto_1fr_auto_auto] sm:items-start sm:gap-4 ${drag.isDragging(g.title, i) ? 'bg-card shadow-lg' : ''}`}>
                    <div className="flex items-center sm:flex-col">
                      {/* 키보드로는 아래 화살표 버튼을 씀 */}
                      <span
                        title="끌어서 순서 바꾸기"
                        onPointerDown={(e) => !save.isPending && list.length > 1 && drag.start(e, g.title, i, move)}
                        className="text-muted-foreground hover:bg-muted grid size-9 cursor-grab touch-none place-items-center rounded-lg select-none active:cursor-grabbing sm:size-7"
                      >
                        <GripVertical aria-hidden className="size-4" />
                      </span>
                      <Button variant="ghost" size="icon-sm" aria-label={`${o.name} 위로`} disabled={!i || save.isPending} onClick={() => move(i, i - 1)}><ArrowUp /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`${o.name} 아래로`} disabled={i === list.length - 1 || save.isPending} onClick={() => move(i, i + 1)}><ArrowDown /></Button>
                    </div>
                    <div className={shown.value ? '' : 'opacity-50'}>
                      <p className="mb-1.5 text-sm font-semibold">{o.name}</p>
                      <Textarea
                        aria-label={`${o.name} 설명`}
                        placeholder="설명 없음"
                        rows={Math.max(1, (desc.value ?? '').split('\n').length)}
                        value={desc.value ?? ''}
                        onChange={(e) => desc.onChange(e.target.value || null)}
                        className={`min-h-9 py-1.5 text-sm ${desc.changed ? 'border-ring bg-accent' : ''}`}
                      />
                    </div>
                    <div className="sm:mt-6.5"><Money label={`${o.name} 가격`} {...price} /></div>
                    <div className="sm:mt-6.5"><Toggle on={shown.value} onChange={shown.onChange} label={shown.value ? '보임' : '숨김'} /></div>
                  </li>
                )
              })}
            </ul>
          </Section>
        )
      })}

      {count > 0 && (
        <div className="bg-card fixed inset-x-0 bottom-0 z-30 border-t px-4 py-3">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <p className="text-sm"><b>{count}개</b> 항목을 고쳤어요. 아직 저장 전이에요.</p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={save.isPending} onClick={() => setDraft({})}>되돌리기</Button>
              <Button disabled={save.isPending} onClick={submit}>{save.isPending ? '저장하는 중…' : '저장'}</Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={!!adding} onOpenChange={(o) => !o && setAdding(null)}>
        <DialogContent aria-describedby={undefined} className="p-5 sm:max-w-md">
          <DialogTitle>{adding?.title} 옵션 추가</DialogTitle>
          {adding && <NewOption group={adding} last={Math.max(0, ...options.data.filter((o) => o.group_title === adding.title).map((o) => o.sort_order))} onClose={() => setAdding(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

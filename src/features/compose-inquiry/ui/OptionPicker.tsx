import { useEffect, useId, useRef, useState } from 'react'

import { exampleWorkId, groupTerm, HAIR_COLOR_STYLES, optionGroups, optionTerm, singleTypes, TermHint, won, type OptionGroup } from '@/entities/commission'
import { works } from '@/entities/work'
import { cn } from '@/shared/lib'

import { bundlePrice, countKey, hasBundle, optionState, type Counts, type InquiryForm } from '../model/form'

const MC2_MSG =
  'VSF 파일에는 MagicaCloth2를 적용할 수 없어요. 프로그램을 Meligo나 Warudo로 바꿔 주세요.'

interface OptionPickerProps {
  onSingles: (next: number[]) => void
  form: InquiryForm
  counts: Counts
  onChange: (key: string, delta: number) => void
  /** 아바타 묶음 옵션 체크 켜고 끄기 */
  onToggleBundle: (name: string) => void
  onShowExample?: (workId: string) => void
}

export function OptionPicker({
  form,
  counts,
  onChange,
  onToggleBundle,
  onShowExample,
  onSingles,
}: OptionPickerProps) {
  return (
    <div className="flex flex-col gap-4">
      {hasBundle(form) && <BundlePicker form={form} onToggle={onToggleBundle} onShowExample={onShowExample} />}
      <div className="divide-y rounded-xl border">
      {form.kind === 'single' && <SingleGroup form={form} onSingles={onSingles} />}
      {optionGroups
        .map((g, gi) => ({ g, gi }))
        // 아바타 묶음으로 옮겨서 남은 줄이 없는 그룹은 숨김
        .filter(({ g }) => g.rows.some((r) => !optionState(g, r.name, form, counts).hidden))
        .map(({ g, gi }) => (
        <OptionGroupItem
          key={g.title}
          group={g}
          gi={gi}
          form={form}
          counts={counts}
          onChange={onChange}
          onShowExample={onShowExample}
        />
      ))}
      </div>
    </div>
  )
}

/** 개인작 버튼으로 들어왔을 때만: 이 아바타에 이미 들어간 옵션. 처음엔 전부 체크, 체크한 만큼 금액에 더함 */
function BundlePicker({
  form,
  onToggle,
  onShowExample,
}: {
  form: InquiryForm
  onToggle: (name: string) => void
  onShowExample?: (workId: string) => void
}) {
  return (
    <fieldset className="bg-accent/40 rounded-xl border px-4 pt-3.5 pb-4">
      <legend className="sr-only">이 아바타에 포함된 옵션</legend>
      <p aria-hidden className="font-medium">이 아바타에 포함된 옵션</p>
      <p className="text-muted-foreground mt-0.5 text-xs">필요 없는 옵션은 체크를 풀면 금액에서 빠져요</p>
      <ul className="mt-3 flex flex-col gap-1">
        {form.bundle.map((name) => {
          const on = form.bundleOn.includes(name)
          return (
            <li key={name} className="bg-card flex items-center gap-3 rounded-lg border px-3 py-2.5">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onToggle(name)}
                  className="accent-primary size-4 shrink-0"
                />
                <span className="text-sm font-medium">{name}</span>
              </label>
              <TermHint term={optionTerm(name)} />
              <ExampleButton workId={exampleWorkId(name)} onShow={onShowExample} />
              <span className={cn('text-sm tabular-nums', on ? 'text-foreground' : 'text-muted-foreground line-through')}>
                {bundlePrice(form, name) ? won(bundlePrice(form, name)) : '무료 포함'}
              </span>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}

/** 단독 작업: 다른 옵션 묶음과 같은 목록으로 */
function SingleGroup({
  form,
  onSingles,
}: {
  form: InquiryForm
  onSingles: (next: number[]) => void
}) {
  const [open, setOpen] = useState(true)
  const id = useId()
  const total = form.singles.length

  return (
    <div className={cn(open && 'bg-accent/40')}>
      <div className="flex items-center gap-3 px-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="focus-visible:ring-ring flex flex-1 items-center gap-3 rounded-md py-3.5 text-left outline-none focus-visible:ring-2"
        >
          <span className="font-medium">단독 작업</span>
          {total > 0 && <b className="text-point ml-auto text-sm font-semibold">{total}개 선택</b>}
          <span
            aria-hidden
            className={cn(
              'border-muted-foreground size-2 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform',
              total > 0 ? '' : 'ml-auto',
              open && '-rotate-[135deg]',
            )}
          />
        </button>
      </div>
      <ul id={id} hidden={!open} className="flex flex-col gap-1 px-4 pb-4">
        {singleTypes.map((s, i) => (
          <li key={s.label} className="bg-card rounded-lg border px-3 py-2.5">
            <label className="flex cursor-pointer items-center gap-4">
              <span className="min-w-0 flex-1">
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-muted-foreground mt-0.5 block text-xs leading-relaxed">{s.desc}</span>
              </span>
              <span className="text-muted-foreground text-sm tabular-nums">{won(s.price)}</span>
              <input
                type="checkbox"
                checked={form.singles.includes(i)}
                onChange={() =>
                  onSingles(
                    form.singles.includes(i)
                      ? form.singles.filter((x) => x !== i)
                      : [...form.singles, i].sort((a, b) => a - b),
                  )
                }
                className="accent-primary size-4 shrink-0"
              />
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ExampleButton({
  workId,
  label = '예시 보기',
  onShow,
}: {
  workId: string | null
  label?: string
  onShow?: (id: string) => void
}) {
  // 예시 자료가 아직 없으면 버튼을 숨김
  if (!workId || !onShow || !works.some((w) => w.id === workId)) return null
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onShow(workId)
      }}
      className="text-point focus-visible:ring-ring rounded text-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
    >
      {label}
    </button>
  )
}

function OptionGroupItem({
  group,
  gi,
  form,
  counts,
  onChange,
  onShowExample,
}: {
  group: OptionGroup
  gi: number
  form: InquiryForm
  counts: Counts
  onChange: (key: string, delta: number) => void
  onShowExample?: (workId: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [tip, setTip] = useState(false)
  const [shake, setShake] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const states = group.rows.map((r) => optionState(group, r.name, form, counts))
  const rows = group.rows.map((r, ri) => ({ r, ri })).filter(({ ri }) => !states[ri].hidden)
  const blocked = states.some((s) => s.blocked)
  const total = group.rows.reduce((a, _, ri) => a + (counts[countKey(gi, ri)] || 0), 0)
  const panelId = `og-${gi}`
  const tipId = `og-tip-${gi}`
  const isOpen = open && !blocked

  const toggle = () => {
    if (blocked) {
      setShake((n) => n + 1)
      setTip(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setTip(false), 3200)
      return
    }
    setOpen((o) => !o)
  }

  return (
    <div className={cn(isOpen && 'bg-accent/40')}>
      <div className="flex items-center gap-3 px-4">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-disabled={blocked || undefined}
          aria-describedby={blocked ? tipId : undefined}
          className={cn(
            'focus-visible:ring-ring flex flex-1 items-center gap-3 rounded-md py-3.5 text-left outline-none focus-visible:ring-2',
            blocked && 'text-muted-foreground',
          )}
        >
          <span key={shake} className={cn('font-medium', shake > 0 && 'animate-nope')}>
            {group.title}
          </span>
          {blocked && (
            <span className="bg-muted text-muted-foreground inline-flex h-5 items-center gap-1 rounded-full px-2 text-xs">
              <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <span className="pill-text">VSF 불가</span>
            </span>
          )}
          {total > 0 && <b className="text-point ml-auto text-sm font-semibold">{total}개 선택</b>}
          {!blocked && (
            <span
              aria-hidden
              className={cn(
                'border-muted-foreground size-2 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform',
                total > 0 ? '' : 'ml-auto',
                isOpen && '-rotate-[135deg]',
              )}
            />
          )}
        </button>
        <TermHint term={groupTerm(group.title)} />
        {blocked && group.title === 'MagicaCloth2' && (
          <ExampleButton workId={exampleWorkId('MagicaCloth2 첫 세팅')} onShow={onShowExample} />
        )}
      </div>
      <p
        id={tipId}
        role="status"
        className={cn('text-destructive px-4 pb-3 text-sm', !(blocked && tip) && 'sr-only')}
      >
        {blocked ? MC2_MSG : ''}
      </p>

      <ul id={panelId} hidden={!isOpen} className="flex flex-col gap-1 px-4 pb-4">
        {rows.map(({ r, ri }) => {
          const k = countKey(gi, ri)
          const s = states[ri]
          const c = counts[k] || 0
          const badge = s.blocked || s.included
          const note =
            s.limit && s.limit !== Infinity
              ? '기본 포함 외에 더 필요한 수량만 선택'
              : s.blocked
                ? 'Meligo · Warudo용 작업만 가능'
                : ''
          const hideControls = s.limit === Infinity || !!s.blocked
          return (
            <li key={k} className="bg-card flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-0.5">
                    <span className="text-sm font-medium">{r.name}</span>
                    <TermHint term={optionTerm(r.name)} />
                  </span>
                  {badge && (
                    <span
                      className={cn(
                        'inline-flex h-5 items-center rounded-full px-2 text-xs',
                        s.blocked ? 'bg-muted text-muted-foreground' : 'bg-accent text-point',
                      )}
                    >
                      <span className="pill-text">{badge}</span>
                    </span>
                  )}
                  {HAIR_COLOR_STYLES.includes(r.name) ? (
                    [
                      ['twotone', '투톤'],
                      ['bridge', '브릿지'],
                      ['gradation', '그라데이션'],
                    ].map(([id, label]) => <ExampleButton key={id} workId={id} label={label} onShow={onShowExample} />)
                  ) : (
                    <ExampleButton workId={exampleWorkId(r.name)} onShow={onShowExample} />
                  )}
                </div>
                {r.desc && (
                  <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed whitespace-pre-line">{r.desc}</p>
                )}
                {note && <p className="text-point mt-0.5 text-xs">{note}</p>}
              </div>
              {!hideControls && (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm tabular-nums">{won(r.price)}</span>
                  <div className="flex items-center rounded-full border">
                    <button
                      type="button"
                      onClick={() => onChange(k, -1)}
                      disabled={!c}
                      aria-label={`${r.name} 빼기`}
                      className="focus-visible:ring-ring grid size-8 place-items-center rounded-full text-lg outline-none focus-visible:ring-2 disabled:opacity-30"
                    >
                      −
                    </button>
                    <output aria-live="polite" className="w-6 text-center text-sm font-semibold tabular-nums">
                      {c}
                    </output>
                    <button
                      type="button"
                      onClick={() => onChange(k, 1)}
                      disabled={r.name.includes('당 1개') && c >= 1}
                      aria-label={`${r.name} 더하기`}
                      className="focus-visible:ring-ring grid size-8 place-items-center rounded-full text-lg outline-none focus-visible:ring-2 disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

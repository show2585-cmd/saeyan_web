import { ChevronDown, Search, UserRound, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { cn, searchText } from '@/shared/lib'

import { boothItems } from '../model/list'
import { boothTabs, ownedItemUrl, ownedShopLabel, type BoothItem, type BoothTab, type OwnedItemId } from '../model/types'

interface OwnedBrowserProps {
  /** 하트가 켜진 상품 번호 */
  picked: OwnedItemId[]
  onToggle: (id: OwnedItemId) => void
  /** 제작자를 눌렀을 때 맨 위로 올릴 스크롤 상자 (창 안이면 창 본문) */
  scrollTop?: () => void
  /** 넓은 화면 한 줄 칸 수 */
  wide?: boolean
  /** 스크롤해도 위에 붙어 있는 필터 줄의 위치 (페이지면 머리글 높이, 창 안이면 0) */
  stickyTop?: string
  /** 필터 줄 바탕색 · 좌우 여백 (감싼 상자 바탕과 안쪽 여백에 맞춤) */
  stickyClassName?: string
}

const sorted = [...boothItems].sort((a, b) => b.released.localeCompare(a.released))
const avatarNames = [...new Set(boothItems.flatMap((b) => b.avatars))].sort((a, b) => a.localeCompare(b, 'ko'))
const tabsOf = (b: BoothItem): BoothTab[] => b.tabs
/** 한 번에 더 보여 줄 개수. 한 줄 칸 수(2 · 3 · 4 · 5)로 대부분 나눠떨어지게 */
const PAGE = 24

/** 가장 가까운 스크롤 상자 (창 안 본문 등). 없으면 페이지 */
function scrollParentOf(el: HTMLElement): HTMLElement | Window {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p)
    if ((overflowY === 'auto' || overflowY === 'scroll') && p.scrollHeight > p.clientHeight) return p
  }
  return window
}

/** 보유 상품 목록: 탭(전체·헤어·의상·…) · 아바타 · 검색 · 제작자 필터 · 하트 */
export function OwnedBrowser({
  picked,
  onToggle,
  scrollTop,
  wide,
  stickyTop = '0px',
  stickyClassName = 'bg-background',
}: OwnedBrowserProps) {
  const [tab, setTab] = useState<'all' | BoothTab>('all')
  const [avatar, setAvatar] = useState('')
  const [query, setQuery] = useState('')
  const [shop, setShop] = useState('')
  const [open, setOpen] = useState<OwnedItemId | null>(null)

  const base = useMemo(() => {
    const k = searchText(query)
    return sorted.filter(
      (b) =>
        (!shop || b.shop === shop) &&
        (!avatar || b.allAvatars || b.avatars.some((a) => a.startsWith(avatar))) &&
        (!k || searchText(`${b.name} ${ownedShopLabel(b)}`).includes(k)),
    )
  }, [query, shop, avatar])
  const shown = tab === 'all' ? base : base.filter((b) => tabsOf(b).includes(tab))
  // 상품이 하나도 없는 탭(메이크업 · 눈 등)은 숨김
  const tabs = boothTabs.filter((t) => t.value === 'all' || boothItems.some((b) => tabsOf(b).includes(t.value as BoothTab)))
  const count = (t: 'all' | BoothTab) => (t === 'all' ? base.length : base.filter((b) => tabsOf(b).includes(t)).length)

  // 무한 스크롤: 처음엔 PAGE개만, 목록 끝이 화면 가까이 오면 PAGE개씩 더. 필터가 바뀌면 처음부터
  const filterKey = `${tab}|${avatar}|${query}|${shop}`
  const [limit, setLimit] = useState({ key: filterKey, n: PAGE })
  const n = limit.key === filterKey ? limit.n : PAGE
  const visible = shown.slice(0, n)
  const hasMore = n < shown.length
  const sentinel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasMore) return
    // root를 비워 두면 창 안 스크롤 상자에 가려진 것도 반영돼서 페이지 · 창 어디서나 동작
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLimit({ key: filterKey, n: n + PAGE })
      },
      { rootMargin: '0px 0px 600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [filterKey, n, hasMore])

  // 필터를 바꿨을 때 목록 중간까지 내려와 있으면 목록 처음(필터 줄 바로 아래)으로 올림
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const toListTop = () => {
    const root = rootRef.current
    const bar = barRef.current
    if (!root || !bar) return
    // 필터 줄이 붙어 있는 만큼(목록 시작이 필터 줄보다 위로 올라간 만큼)만 되돌림
    const delta = root.getBoundingClientRect().top - bar.getBoundingClientRect().top
    if (delta > -1) return
    scrollParentOf(root).scrollBy({ top: delta })
  }

  return (
    <div ref={rootRef}>
      <div
        ref={barRef}
        className={cn('sticky z-10', stickyClassName)}
        style={{ top: stickyTop }}
      >
      <div className="flex flex-col-reverse gap-3 md:flex-row md:items-center md:gap-3 md:border-b">
        <div role="tablist" aria-label="상품 종류" className="flex overflow-x-auto overflow-y-hidden max-md:border-b md:mr-auto">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => {
                setTab(t.value)
                setOpen(null)
                toListTop()
              }}
              className={cn(
                'relative flex shrink-0 items-baseline justify-center gap-1.5 px-1.5 pt-2.5 pb-3.5 md:py-4 text-[14px] whitespace-nowrap outline-none max-sm:flex-1 sm:px-4 sm:text-[15px]',
                'focus-visible:ring-ring rounded-md focus-visible:ring-2',
                tab === t.value ? 'text-foreground font-extrabold' : 'text-muted-foreground font-medium',
              )}
            >
              {t.label}
              <span className="text-sm font-medium opacity-75 max-sm:hidden">{count(t.value)}</span>
              {tab === t.value && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full"
                  style={{ background: 'var(--point)' }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-2 md:gap-2.5">
          <AvatarCombo
            value={avatar}
            onChange={(v) => {
              setAvatar(v)
              setOpen(null)
              toListTop()
            }}
          />
          <label className="bg-card focus-within:border-foreground relative flex h-10 min-w-0 flex-1 items-center rounded-[10px] border md:w-60 md:flex-none">
            <Search aria-hidden className="text-muted-foreground pointer-events-none absolute left-3 size-4" />
            <input
              type="search"
              aria-label="상품명, 제작자 검색"
              placeholder="상품명, 제작자 검색"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOpen(null)
                toListTop()
              }}
              className="placeholder:text-muted-foreground/75 h-full w-full min-w-0 bg-transparent pr-3 pl-9 text-[13.5px] outline-none"
            />
          </label>
        </div>
      </div>

      {shop && (
        <div className="text-muted-foreground flex pt-4 items-center gap-2 text-[13px]">
          제작자
          <button
            type="button"
            onClick={() => {
              setShop('')
              toListTop()
            }}
            aria-label="제작자 필터 해제"
            className="bg-foreground text-background inline-flex h-7 items-center gap-1.5 rounded-full pr-[9.75px] pl-[12.75px] text-[12.5px] font-bold"
          >
            <span className="pill-text">{shop}</span>
            <X aria-hidden className="size-3" strokeWidth={2.6} />
          </button>
        </div>
      )}
      </div>

      {shown.length ? (
        <ul
          className={cn(
            'grid grid-cols-3 gap-x-2 gap-y-4 pt-3 pb-6 sm:gap-x-4 sm:gap-y-6 sm:pt-5',
            wide ? 'lg:grid-cols-5 lg:gap-x-5 lg:gap-y-8' : 'lg:grid-cols-4',
          )}
        >
          {visible.map((b) => {
            const on = picked.includes(b.id)
            const isOpen = open === b.id
            return (
              <li key={b.id} className="min-w-0">
                <div className="relative">
                  <a
                    href={ownedItemUrl(b.id)}
                    target="_blank"
                    rel="noopener"
                    tabIndex={-1}
                    aria-hidden
                    className="group bg-accent block aspect-square overflow-hidden rounded-2xl"
                  >
                    <img
                      src={b.thumb}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </a>
                  {b.free && (
                    <span className="text-foreground pointer-events-none absolute top-4 left-2.5 inline-flex h-[22px] items-center rounded-full bg-white px-[9px] text-[11.5px] font-extrabold tracking-[.02em] shadow-[0_2px_8px_rgba(44,55,96,.14)]">
                      <span className="pill-text">무료</span>
                    </span>
                  )}
                  {b.note && (
                    <span className="text-foreground pointer-events-none absolute bottom-2.5 left-2.5 inline-flex h-[22px] items-center rounded-full bg-white px-[9px] text-[11.5px] font-extrabold shadow-[0_2px_8px_rgba(44,55,96,.14)]">
                      <span className="pill-text">{b.note}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${b.name} ${on ? '빼기' : '담기'}`}
                    onClick={() => onToggle(b.id)}
                    className={cn(
                      'group/add absolute top-[5px] right-[5px] size-7 rounded-full sm:top-2.5 sm:right-2.5 sm:size-[34px] before:absolute before:-inset-[9px] before:rounded-full before:content-[""]',
                      on
                        ? 'text-white'
                        : 'text-[#2c3760]',
                    )}
                  >
                    {/* 원과 기호를 한 그림에 같이 그려야 카드 위치가 어디든 가운데가 맞음 */}
                    <svg aria-hidden viewBox="0 0 34 34" className={cn('block size-7 sm:size-[34px]', on && 'drop-shadow-[0_2px_5px_rgba(44,55,96,.2)]')}>
                      <circle cx="17" cy="17" r="17" className={on ? 'fill-[#2c3760]' : 'fill-white [fill-opacity:.75] group-hover/add:[fill-opacity:1]'} />
                      <path d={on ? 'm10.5 17.5 4.5 4.5 8.5-9.5' : 'M17 10.5v13M10.5 17h13'} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={on ? 2.3 : 2} className={on ? undefined : '[stroke-opacity:.7] group-hover/add:[stroke-opacity:1]'} />
                    </svg>
                  </button>
                </div>
                <a
                  href={ownedItemUrl(b.id)}
                  target="_blank"
                  rel="noopener"
                  className="font-heading group mt-1.5 flex items-center gap-1 px-0.5 text-[12.5px] leading-snug font-extrabold sm:mt-2.5 sm:text-base"
                >
                  <span className="truncate group-hover:underline group-hover:underline-offset-[3px]">{b.name}</span>
                </a>
                <div className="mt-0.5 flex flex-col items-start gap-1 px-0.5 sm:mt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                  <button
                    type="button"
                    title={`${b.shop} 상품만 보기`}
                    onClick={() => {
                      setShop(b.shop)
                      setOpen(null)
                      if (scrollTop) scrollTop()
                      else toListTop()
                    }}
                    className="text-muted-foreground/80 hover:text-muted-foreground max-w-full min-w-0 truncate py-0.5 text-left text-xs hover:underline hover:underline-offset-[3px]"
                  >
                    {ownedShopLabel(b)}
                  </button>
                  {b.avatarCount > 0 && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : b.id)}
                      className="bg-accent text-foreground inline-flex h-6 shrink-0 items-center gap-0.5 rounded-full pr-[8.3px] pl-[9.7px] text-xs font-extrabold"
                    >
                      <span className="pill-text">{b.avatarCount}종</span>
                      <ChevronDown
                        aria-hidden
                        className={cn('size-3 -translate-y-[0.25px] transition-transform', isOpen && 'rotate-180')}
                        strokeWidth={2.6}
                      />
                    </button>
                  )}
                </div>
                {isOpen && (
                  <div className="bg-accent text-muted-foreground mt-2 rounded-xl p-3 text-[12.5px] leading-relaxed">
                    <b className="text-foreground mb-1.5 block">대응 아바타 {Math.max(b.avatars.length, b.avatarCount)}종</b>
                    {b.avatars.length ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {b.avatars.map((a) => (
                          <li
                            key={a}
                            className={cn(
                              'rounded-full px-2 pt-[2.85px] pb-[1.15px] text-[11.5px] font-semibold',
                              avatar && a.startsWith(avatar) ? 'bg-foreground text-background' : 'bg-card text-foreground',
                            )}
                          >
                            <span className="pill-text">{a}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      '아바타별 목록은 상품 페이지에서 확인해 주세요.'
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      ) : null}
      {hasMore && (
        <div ref={sentinel} aria-hidden className="flex justify-center pb-6">
          <span className="border-muted-foreground/30 border-t-muted-foreground size-5 animate-spin rounded-full border-2" />
        </div>
      )}
      {!shown.length && (
        <p className="text-muted-foreground grid min-h-52 place-items-center text-sm">조건에 맞는 보유 상품이 없어요.</p>
      )}
    </div>
  )
}

/** 아바타 고르기: 글로 써서도 고름. 쓴 글자로 시작하는 아바타만 목록에 뜸 (시 → 시나노 · 시오 · 시폰) */
function AvatarCombo({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value)
  const [show, setShow] = useState(false)
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  // 목록이 열려 있으면 Esc는 목록만 닫음 (감싼 창이 먼저 받아 닫히지 않게 window 캡처에서 막음)
  useEffect(() => {
    if (!show) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.target !== input.current) return
      e.preventDefault()
      setShow(false)
    }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  }, [show])
  // 이미 고른 상태에서 다시 열면 전체 목록
  const k = avatarNames.includes(text.trim()) ? '' : text.trim()
  const opts = avatarNames.filter((a) => a.startsWith(k))
  const set = (v: string) => {
    setText(v)
    setActive(-1)
    onChange(v.trim())
  }
  const choose = (v: string) => {
    set(v)
    setShow(false)
  }
  return (
    <label className="bg-card focus-within:border-foreground relative flex h-10 shrink-0 items-center rounded-[10px] border max-md:basis-[42%] md:w-44">
      <UserRound aria-hidden className="text-muted-foreground pointer-events-none absolute left-3 size-4" />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="아바타"
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="전체 아바타"
        value={text}
        onChange={(e) => {
          set(e.target.value)
          setShow(true)
        }}
        onFocus={() => setShow(true)}
        onClick={(e) => {
          e.currentTarget.select()
          setShow(true)
        }}
        onBlur={() => setShow(false)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setShow(true)
            if (!opts.length) return
            const n = opts.length
            setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % n : i <= 0 ? n - 1 : i - 1))
          } else if (e.key === 'Enter') {
            e.preventDefault()
            const v = active >= 0 ? opts[active] : opts.length === 1 ? opts[0] : undefined
            if (v) choose(v)
            else setShow(false)
          }
        }}
        className="placeholder:text-foreground h-full w-full min-w-0 bg-transparent pr-7 pl-8 text-[13.5px] md:pr-9 md:pl-9 font-bold outline-none placeholder:opacity-100"
      />
      <button
        type="button"
        aria-label={text ? '아바타 지우기' : '아바타 목록 열기'}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (text) set('')
          else setShow((s) => !s)
          input.current?.focus()
        }}
        className="hover:bg-muted absolute right-0.5 grid size-7 place-items-center rounded-lg md:right-1 md:size-8"
      >
        {text ? <X aria-hidden className="size-4" /> : <ChevronDown aria-hidden className="size-4" />}
      </button>
      {show && (
        <ul
          id={listId}
          role="listbox"
          aria-label="아바타"
          onMouseDown={(e) => e.preventDefault()}
          className="bg-card absolute top-[calc(100%+6px)] -left-px z-20 max-h-60 min-w-[calc(100%+2px)] overflow-auto rounded-xl border p-1.5 shadow-lg"
        >
          {opts.length ? (
            opts.map((a, i) => (
              <li
                key={a}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                ref={i === active ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                onClick={(e) => {
                  e.preventDefault() // label이 입력 칸을 다시 눌러 목록이 또 열리지 않게
                  choose(a)
                }}
                className="hover:bg-muted aria-selected:bg-muted cursor-pointer rounded-lg px-2.5 py-2 text-[13.5px] whitespace-nowrap"
              >
                {k ? (
                  <>
                    <b className="font-extrabold">{a.slice(0, k.length)}</b>
                    {a.slice(k.length)}
                  </>
                ) : (
                  a
                )}
              </li>
            ))
          ) : (
            <li className="text-muted-foreground px-2.5 py-2 text-[13.5px]">맞는 아바타가 없어요</li>
          )}
        </ul>
      )}
    </label>
  )
}

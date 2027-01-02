import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { Button } from '@/shared/ui'

import { db, useTable } from './db'
import { Chip, Section } from './parts'

interface Item {
  name: string
  value: number
}
interface Stats {
  users: number
  sessions: number
  views: number
  live: number | null
  daily: { date: string; users: number; views: number }[]
  events: Record<string, { count: number; users: number } | undefined>
  sources: Item[] | null
  steps: Item[] | null
  works: Item[] | null
  platforms: Item[] | null
}

const ranges = [7, 28, 90] as const
const errors: Record<string, string> = {
  login: '다시 로그인해 주세요.',
  not_admin: '관리자 계정이 아니에요.',
  not_configured: 'GA4 연결 설정이 없어요. 운영 사이트(heysaeyan.shop/admin)에서만 볼 수 있어요.',
  ga_permission: 'GA4가 아직 이 사이트의 접근을 허용하지 않아요. GA4 속성 액세스 관리에 서비스 계정을 뷰어로 추가해 주세요.',
}
const num = (n: number) => n.toLocaleString('ko-KR')
const day = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`

async function load(days: number): Promise<Stats> {
  const { data } = await db!.auth.getSession()
  const res = await fetch(`/api/stats?days=${days}`, { headers: { Authorization: `Bearer ${data.session?.access_token}` } })
  const body = res.headers.get('content-type')?.includes('json') ? await res.json() : null
  if (!res.ok || !body) throw new Error(errors[body?.error ?? (body ? '' : 'not_configured')] ?? '잠시 뒤 다시 시도해 주세요.')
  return body
}

function Tile({ label, value, hint }: { label: string; value: number | null; hint?: string }) {
  return (
    <div className="bg-card rounded-2xl border p-4">
      <p className="text-muted-foreground text-sm">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value === null ? '–' : num(value)}</p>
      {hint && <p className="text-muted-foreground mt-0.5 text-xs">{hint}</p>}
    </div>
  )
}

/** 날짜별 방문자 막대. 막대 위에 올리거나 누르면 그날 숫자가 위에 나옴 */
function Daily({ list }: { list: Stats['daily'] }) {
  const [on, setOn] = useState<number | null>(null)
  const max = Math.max(1, ...list.map((d) => d.users))
  const picked = on === null ? null : list[on]
  return (
    <>
      <p className="mb-3 text-sm" aria-live="polite">
        {picked ? <><b>{day(picked.date)}</b> 방문자 {num(picked.users)}명 · 조회 {num(picked.views)}회</> : <span className="text-muted-foreground">막대에 올리면 그날 숫자가 나와요. 가장 많은 날은 {num(Math.max(...list.map((d) => d.users)))}명이에요.</span>}
      </p>
      <div className="flex h-40 border-b" onPointerLeave={() => setOn(null)}>
        {list.map((d, i) => (
          <div key={d.date} className="flex min-w-0 flex-1 items-end justify-center px-px" onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)}>
            <div className={`bg-ring w-full max-w-6 rounded-t-[4px] ${on === null || on === i ? '' : 'opacity-40'}`} style={{ height: `${(d.users / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="text-muted-foreground mt-1.5 flex justify-between text-xs"><span>{day(list[0].date)}</span><span>{day(list[list.length - 1].date)}</span></div>
      <details className="mt-3 text-sm">
        <summary className="text-muted-foreground cursor-pointer">표로 보기</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full tabular-nums">
            <thead><tr className="text-muted-foreground text-left"><th className="py-1 font-medium">날짜</th><th className="py-1 text-right font-medium">방문자</th><th className="py-1 text-right font-medium">조회</th></tr></thead>
            <tbody>{[...list].reverse().map((d) => <tr key={d.date} className="border-t"><td className="py-1">{day(d.date)}</td><td className="text-right">{num(d.users)}</td><td className="text-right">{num(d.views)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </>
  )
}

function Bars({ list, unit }: { list: Item[] | null; unit: string }) {
  if (!list) return <p className="text-muted-foreground text-sm">이 항목은 불러오지 못했어요.</p>
  if (!list.length) return <p className="text-muted-foreground text-sm">이 기간에는 기록이 없어요.</p>
  const max = Math.max(1, ...list.map((x) => x.value))
  return (
    <ul className="grid gap-3">
      {list.map((x) => (
        <li key={x.name} className="text-sm">
          <div className="flex justify-between gap-3"><span className="min-w-0 break-words">{x.name}</span><span className="shrink-0 font-semibold tabular-nums">{num(x.value)}{unit}</span></div>
          <div className="mt-1 h-2"><div className="bg-ring h-full rounded-r-[4px]" style={{ width: `${(x.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  )
}

export function StatsTab() {
  const [days, setDays] = useState<number>(28)
  const stats = useQuery({ queryKey: ['stats', days], queryFn: () => load(days), staleTime: 5 * 60_000, retry: false, refetchOnWindowFocus: false })
  const inquiries = useTable('inquiries', ['-created_at'])
  const s = stats.data
  const from = s && new Date(`${s.daily[0].date}T00:00:00+09:00`).getTime()
  const saved = from && inquiries.data ? inquiries.data.filter((r) => new Date(r.created_at).getTime() >= from).length : null
  const count = (name: string) => s?.events[name]?.count ?? 0

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5" role="group" aria-label="기간">
          {ranges.map((d) => <Chip key={d} on={days === d} onClick={() => setDays(d)}>최근 {d}일</Chip>)}
        </div>
        <Button variant="outline" disabled={stats.isFetching} onClick={() => stats.refetch()}>{stats.isFetching ? '불러오는 중…' : '새로 불러오기'}</Button>
      </div>
      {!s ? (
        <p className="text-muted-foreground py-10 text-center text-sm">{stats.error ? `통계를 불러오지 못했어요. ${stats.error.message}` : '불러오는 중…'}</p>
      ) : (
        <>
          {stats.error && <p role="alert" className="text-destructive text-sm">새로 불러오지 못해서 전에 받은 숫자예요. {stats.error.message}</p>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Tile label="지금 접속" value={s.live} hint="최근 30분" />
            <Tile label="방문자" value={s.users} />
            <Tile label="방문" value={s.sessions} />
            <Tile label="페이지 조회" value={s.views} />
            <Tile label="양식 복사" value={count('inquiry_copy')} hint="버튼을 누른 횟수" />
            <Tile label="저장된 문의" value={saved} hint="문의 탭에 있는 수" />
          </div>
          <Section title="날짜별 방문자" hint="오늘과 어제 숫자는 집계가 늦어 나중에 늘 수 있어요."><Daily key={days} list={s.daily} /></Section>
          <div className="grid items-start gap-5 md:grid-cols-2">
            <Section title="들어온 곳" hint="direct는 주소를 직접 쳤거나 어디서 왔는지 모르는 방문이에요."><Bars list={s.sources} unit="회" /></Section>
            <Section title="문의 양식" hint="각 단계까지 간 사람 수예요.">
              <Bars list={s.steps && [...s.steps, { name: '양식 복사', value: s.events.inquiry_copy?.users ?? 0 }]} unit="명" />
            </Section>
            <Section title="많이 본 작품" hint="상세 창을 연 횟수, 10개까지"><Bars list={s.works} unit="회" /></Section>
            <Section title="신청 사이트로 나간 클릭"><Bars list={s.platforms} unit="회" /></Section>
            <Section title="그 밖의 클릭">
              <Bars
                list={[
                  { name: '디스코드', value: count('click_discord') },
                  { name: 'X 프로필', value: count('click_x') },
                  { name: 'BOOTH 상품', value: count('click_booth') },
                  { name: '도우미 열기', value: count('assistant_open') },
                  { name: '도우미에게 질문', value: count('assistant_ask') },
                ]}
                unit="회"
              />
            </Section>
          </div>
        </>
      )}
    </div>
  )
}

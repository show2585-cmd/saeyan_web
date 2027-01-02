import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

import { cn } from '@/shared/lib'
import { Button, Input } from '@/shared/ui'

import { db, useTable } from './db'
import { FaqTab } from './FaqTab'
import { InquiriesTab } from './InquiriesTab'
import { ItemsTab } from './ItemsTab'
import { Field } from './parts'
import { PricingTab } from './PricingTab'
import { StatsTab } from './StatsTab'
import { StatusTab } from './StatusTab'

const tabs = [
  { id: 'inquiries', label: '문의', view: InquiriesTab },
  { id: 'status', label: '판매 상태', view: StatusTab },
  { id: 'items', label: '보유 상품', view: ItemsTab },
  { id: 'pricing', label: '가격 · 옵션', view: PricingTab },
  { id: 'faq', label: 'Q&A', view: FaqTab },
  { id: 'stats', label: '통계', view: StatsTab },
] as const

const Center = ({ children }: { children: ReactNode }) => (
  <main className="grid min-h-dvh place-items-center p-5">
    <div className="bg-card grid w-full max-w-sm gap-4 rounded-2xl border p-6">{children}</div>
  </main>
)

function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    const { error } = await db!.auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('password')) })
    setBusy(false)
    if (error) setError(error.code === 'invalid_credentials' ? '이메일 또는 비밀번호가 맞지 않아요.' : `로그인하지 못했어요. ${error.message}`)
  }
  return (
    <Center>
      <h1 className="text-xl font-bold">새얀 관리자</h1>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="이메일">
          <Input name="email" type="email" autoComplete="username" required className="h-10" />
        </Field>
        <Field label="비밀번호">
          <Input name="password" type="password" autoComplete="current-password" required className="h-10" />
        </Field>
        {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
        <Button size="lg" disabled={busy}>{busy ? '확인하는 중…' : '로그인'}</Button>
      </form>
    </Center>
  )
}

/** 탭 이름 옆 새 문의 수 */
function NewCount() {
  const n = useTable('inquiries', ['-created_at']).data?.filter((r) => r.status === 'new').length
  return n ? <span className="bg-primary text-primary-foreground ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums">{n}<span className="sr-only">개 새 문의</span></span> : null
}

function Panel({ session }: { session: Session }) {
  const [tab, setTab] = useState<string>(() => tabs.find((t) => t.id === location.hash.slice(1))?.id ?? 'inquiries')
  const admin = useQuery({
    queryKey: ['is-admin', session.user.id],
    queryFn: async () => {
      const { data, error } = await db!.rpc('is_admin')
      if (error) throw error
      return data as boolean
    },
  })
  const logout = <Button variant="outline" onClick={() => db!.auth.signOut({ scope: 'local' })}>로그아웃</Button>

  if (admin.isPending) return <Center><p className="text-muted-foreground text-sm">권한을 확인하는 중…</p></Center>
  if (!admin.data)
    return (
      <Center>
        <h1 className="text-lg font-bold">{admin.error ? '권한을 확인하지 못했어요' : '관리자 계정이 아니에요'}</h1>
        <p className="text-muted-foreground text-sm">{admin.error?.message ?? `${session.user.email} 계정은 관리자 명단에 없어요.`}</p>
        {logout}
      </Center>
    )

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-4">
        <h1 className="text-lg font-bold">새얀 관리자</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild><a href="/" target="_blank" rel="noreferrer">사이트 보기</a></Button>
          {logout}
        </div>
      </header>
      <nav aria-label="관리 메뉴" className="bg-background sticky top-0 z-20 -mx-4 mb-5 flex gap-1 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => {
              setTab(t.id)
              history.replaceState(null, '', `#${t.id}`)
            }}
            className={cn(
              'focus-visible:ring-ring h-11 shrink-0 border-b-2 border-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset',
              tab === t.id ? 'border-primary font-bold' : 'text-muted-foreground',
            )}
          >
            {t.label}
            {t.id === 'inquiries' && <NewCount />}
          </button>
        ))}
      </nav>
      {/* 탭을 옮겨도 고치던 내용이 남도록 숨기기만 함. 통계는 고칠 게 없어 열 때만 불러옴 */}
      {tabs.filter((t) => t.id !== 'stats' || tab === 'stats').map((t) => (
        <main key={t.id} hidden={tab !== t.id}><t.view /></main>
      ))}
    </div>
  )
}

export function AdminApp() {
  const client = useQueryClient()
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    if (!db) return
    const { data } = db.auth.onAuthStateChange((event, next) => {
      setSession(next)
      if (event === 'SIGNED_OUT') client.clear()
    })
    return () => data.subscription.unsubscribe()
  }, [client])

  if (!db) return <Center><p className="text-sm">Supabase 환경변수가 없어요. (.env.example 참고)</p></Center>
  if (session === undefined) return <Center><p className="text-muted-foreground text-sm">불러오는 중…</p></Center>
  return session ? <Panel key={session.user.id} session={session} /> : <Login />
}

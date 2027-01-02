import { createClient } from '@supabase/supabase-js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import type { BoothTab } from '@/entities/booth-item'
import type { WorkStatus } from '@/entities/work'
import { env } from '@/shared/config'

/** 로그인까지 되는 연결. 고칠 권한은 DB가 확인함 (private.admins 명단) */
export const db = env.supabaseUrl && env.supabaseKey ? createClient(env.supabaseUrl, env.supabaseKey) : null

export interface ItemRow {
  id: string
  name: string
  shop: string
  thumb: string
  released: string
  tabs: BoothTab[]
  avatars: string[]
  avatar_count: number
  free: boolean
  all_avatars: boolean
  note: string | null
  visible: boolean
  sort_order: number
}
export interface FaqRow {
  id: number
  question: string
  answer: string
  link: 'owned' | 'markets' | null
  keywords: string[] | null
  visible: boolean
  sort_order: number
}
export interface StatusRow {
  work_id: string
  title: string
  status: WorkStatus
}
export interface OutfitRow {
  id: number
  work_id: string
  name: string
  item_ids: string[]
}
export interface SettingsRow {
  id: boolean
  open_discount: number
  review_discount: number
}
export interface SetRow {
  kind: 'debut' | 'personal'
  program: string
  price: number
  artmug_price: number
}
export interface SingleRow {
  label: string
  description: string
  price: number
  artmug_price: number | null
  sort_order: number
}
export interface GroupRow {
  title: string
  soon: boolean
  visible: boolean
  sort_order: number
}
export interface OptionRow {
  name: string
  group_title: string
  description: string | null
  price: number
  visible: boolean
  sort_order: number
}

export interface InquiryRow {
  id: number
  created_at: string
  name: string
  discord: string
  work: string
  estimate: number
  body: string
  status: 'new' | 'talking' | 'done'
  memo: string
}

interface Tables {
  inquiries: InquiryRow
  booth_items: ItemRow
  faqs: FaqRow
  work_status: StatusRow
  work_outfits: OutfitRow
  commission_settings: SettingsRow
  commission_sets: SetRow
  commission_singles: SingleRow
  commission_option_groups: GroupRow
  commission_options: OptionRow
}
export type TableName = keyof Tables

export function useTable<T extends TableName>(table: T, order: string[] = []) {
  return useQuery({
    queryKey: ['admin', table],
    queryFn: async () => {
      let q = db!.from(table as string).select('*')
      for (const o of order) q = q.order(o.replace('-', ''), { ascending: !o.startsWith('-') })
      const { data, error } = await q
      if (error) throw error
      return data as Tables[T][]
    },
  })
}

type Result = PromiseLike<{ data: unknown[] | null; error: { message: string; code?: string } | null }>

/** 권한이 없으면 DB가 오류 없이 0줄만 고치므로, 바뀐 줄이 있는지까지 확인 */
async function check(result: Result) {
  const { data, error } = await result
  if (error?.code === '23505') throw new Error('같은 항목이 이미 있어요.')
  if (error) throw new Error(error.message)
  if (!data?.length) throw new Error('저장되지 않았어요. 다시 로그인해 주세요.')
}

export const insertRow = <T extends TableName>(table: T, row: Partial<Tables[T]>) =>
  check(db!.from(table as string).insert(row as never).select())
export const upsertRow = <T extends TableName>(table: T, row: Partial<Tables[T]>) =>
  check(db!.from(table as string).upsert(row as never).select())
export const updateRow = <T extends TableName>(table: T, key: Partial<Tables[T]>, patch: Partial<Tables[T]>) =>
  check(db!.from(table as string).update(patch as never).match(key).select())
export const deleteRow = <T extends TableName>(table: T, key: Partial<Tables[T]>) =>
  check(db!.from(table as string).delete().match(key).select())

/** 저장하고 목록을 새로 받음. 일부만 저장되고 실패해도 화면은 DB 내용으로 맞춤 */
export function useSave(done = '저장했어요. 사이트를 새로고침하면 보여요.') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSuccess: () => toast.success(done),
    onError: (e) => toast.error(`저장하지 못했어요. ${e.message}`),
    onSettled: () => client.invalidateQueries({ queryKey: ['admin'] }),
  })
}

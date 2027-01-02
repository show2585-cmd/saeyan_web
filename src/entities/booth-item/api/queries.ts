import { queryOptions } from '@tanstack/react-query'

import { supabase } from '@/shared/api'

import type { BoothItem, BoothTab, OwnedItemId } from '../model/types'

interface BoothItemRow {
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
}

const toBoothItem = (row: BoothItemRow): BoothItem => ({
  id: row.id.startsWith('eden:') ? (row.id as OwnedItemId) : Number(row.id),
  name: row.name,
  shop: row.shop,
  thumb: row.thumb,
  released: row.released,
  tabs: row.tabs,
  avatars: row.avatars,
  avatarCount: row.avatar_count,
  free: row.free,
  allAvatars: row.all_avatars,
  note: row.note ?? undefined,
})

/** 보유 상품 목록 (최신순). 원본은 Supabase의 booth_items 표 */
export const boothItemsQuery = queryOptions({
  queryKey: ['booth-items'],
  queryFn: async ({ signal }): Promise<BoothItem[]> => {
    if (!supabase) throw new Error('Supabase 환경변수가 없어요 (.env.example 참고)')
    const { data, error } = await supabase
      .from('booth_items')
      .select('id, name, shop, thumb, released, tabs, avatars, avatar_count, free, all_avatars, note')
      .order('released', { ascending: false })
      .order('sort_order')
      .abortSignal(signal)
      .overrideTypes<BoothItemRow[], { merge: false }>()
    if (error) throw error
    return data.map(toBoothItem)
  },
})

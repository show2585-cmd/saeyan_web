import { queryOptions } from '@tanstack/react-query'

import { supabase } from '@/shared/api'

import type { WorkOutfit, WorkStatus } from '../model/types'

/** 개인작 판매 상태 (작업물 id → 상태). 원본은 Supabase의 work_status 표 */
export const workStatusQuery = queryOptions({
  queryKey: ['work-status'],
  queryFn: async ({ signal }): Promise<Record<string, WorkStatus>> => {
    if (!supabase) throw new Error('Supabase 환경변수가 없어요 (.env.example 참고)')
    const { data, error } = await supabase
      .from('work_status')
      .select('work_id, status')
      .abortSignal(signal)
      .overrideTypes<{ work_id: string; status: WorkStatus }[], { merge: false }>()
    if (error) throw error
    if (!data.length) throw new Error('판매 상태가 비어 있어요')
    return Object.fromEntries(data.map((r) => [r.work_id, r.status]))
  },
})

/** 개인작 예시 구성 (추가한 순서). 원본은 Supabase의 work_outfits 표. 하나도 없을 수 있음 */
export const workOutfitsQuery = queryOptions({
  queryKey: ['work-outfits'],
  queryFn: async ({ signal }): Promise<WorkOutfit[]> => {
    if (!supabase) throw new Error('Supabase 환경변수가 없어요 (.env.example 참고)')
    const { data, error } = await supabase
      .from('work_outfits')
      .select('id, work_id, name, item_ids')
      .order('id')
      .abortSignal(signal)
      .overrideTypes<{ id: number; work_id: string; name: string; item_ids: string[] }[], { merge: false }>()
    if (error) throw error
    return data.map((r) => ({ id: r.id, workId: r.work_id, name: r.name, itemIds: r.item_ids }))
  },
})

import { queryOptions } from '@tanstack/react-query'

import { supabase } from '@/shared/api'

import type { Faq, PricingData } from '../model/types'

/** 가격이 하나라도 빠진 채로 오면 쓰지 않음 (견적이 틀리지 않게 저장해 둔 가격으로) */
const isComplete = (d: PricingData | undefined) =>
  d?.sets?.debut?.length === 3 && d.sets.personal?.length === 3 && !!d.singles?.length && !!d.groups?.length

/** 가격 · 옵션 · 할인. 원본은 Supabase의 commission_* 표 */
export const pricingQuery = queryOptions({
  queryKey: ['commission-pricing'],
  queryFn: async ({ signal }): Promise<PricingData> => {
    if (!supabase) throw new Error('Supabase 환경변수가 없어요 (.env.example 참고)')
    const { data, error } = await supabase
      .from('commission_pricing')
      .select('data')
      .abortSignal(signal)
      .overrideTypes<{ data: PricingData }[], { merge: false }>()
    if (error) throw error
    const pricing = data[0]?.data
    if (!isComplete(pricing)) throw new Error('가격 데이터가 빠져 있어요')
    return pricing
  },
})

interface FaqRow {
  question: string
  answer: string
  link: Faq['link'] | null
  keywords: string[] | null
}

/** 문의 페이지 Q&A. 원본은 Supabase의 faqs 표 */
export const faqsQuery = queryOptions({
  queryKey: ['faqs'],
  queryFn: async ({ signal }): Promise<Faq[]> => {
    if (!supabase) throw new Error('Supabase 환경변수가 없어요 (.env.example 참고)')
    const { data, error } = await supabase
      .from('faqs')
      .select('question, answer, link, keywords')
      .order('sort_order')
      .order('id')
      .abortSignal(signal)
      .overrideTypes<FaqRow[], { merge: false }>()
    if (error) throw error
    return data.map((r) => ({
      q: r.question,
      a: r.answer,
      link: r.link ?? undefined,
      keywords: r.keywords ?? undefined,
    }))
  },
})

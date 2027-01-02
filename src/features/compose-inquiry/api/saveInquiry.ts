import { supabase } from '@/shared/api'

export interface InquiryRecord {
  /** 같은 화면에서 다시 복사하면 같은 문의를 고침 */
  token: string
  name: string
  discord: string
  work: string
  estimate: number
  body: string
}

/** 관리자 페이지의 '문의'에 저장. 실패해도 손님의 복사에는 영향이 없도록 오류를 내지 않음. 개발 서버에서는 저장 안 함 */
export async function saveInquiry(r: InquiryRecord) {
  if (!supabase || import.meta.env.DEV) return
  const { error } = await supabase.rpc('submit_inquiry', {
    p_token: r.token,
    p_name: r.name.trim().slice(0, 100),
    p_discord: r.discord.trim().slice(0, 100),
    p_work: r.work.slice(0, 300),
    p_estimate: r.estimate,
    p_body: r.body.slice(0, 20000),
  })
  if (error) console.warn('문의 저장 실패', error.message)
}

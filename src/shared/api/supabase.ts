import { PostgrestClient } from '@supabase/postgrest-js'

import { env } from '@/shared/config'

/**
 * Supabase DB 연결. 환경변수가 없으면 null (저장해 둔 목록으로 동작).
 * 로그인 · 실시간 기능은 안 써서 supabase-js 대신 가벼운 DB 부분만 씀. 쓰는 법은 supabase.from(...)으로 같음
 */
export const supabase =
  env.supabaseUrl && env.supabaseKey
    ? new PostgrestClient(`${env.supabaseUrl}/rest/v1`, { headers: { apikey: env.supabaseKey } })
    : null

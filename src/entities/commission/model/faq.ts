import { queryClient } from '@/shared/api'

import { faqsQuery } from '../api/queries'
import { savedFaqs } from './faq-saved'
import type { Faq } from './types'

/**
 * 문의 페이지 Q&A. Supabase의 faqs 표에서 고칩니다. 사이트 안내 도우미(챗봇)도 이 내용을 그대로 근거로 씀.
 * DB에서 못 받았으면 빌드할 때 저장해 둔 목록(faq-saved.ts)
 */
export const faqs: Faq[] = queryClient.getQueryData(faqsQuery.queryKey) ?? savedFaqs

import { useCallback, useMemo, useState } from 'react'

import { build, initialForm, sanitizeCounts, type Counts, type InquiryForm } from './form'

export function useInquiryForm() {
  // 작업물 창의 '이 작품 문의하기'로 오면 (?work=작품 이름) 개인작과 작품 이름을 미리 채움
  const [state, setState] = useState<{ form: InquiryForm; counts: Counts }>(() => {
    const work = new URLSearchParams(window.location.search).get('work')?.trim()
    return { form: work ? { ...initialForm, kind: 'personal', work } : initialForm, counts: {} }
  })

  const setField = useCallback(<K extends keyof InquiryForm>(key: K, value: InquiryForm[K]) => {
    setState((s) => {
      const form = { ...s.form, [key]: value }
      return { form, counts: sanitizeCounts(form, s.counts) }
    })
  }, [])

  const changeCount = useCallback((key: string, delta: number) => {
    setState((s) => {
      const counts = { ...s.counts, [key]: Math.max(0, (s.counts[key] || 0) + delta) }
      return { form: s.form, counts: sanitizeCounts(s.form, counts) }
    })
  }, [])

  const result = useMemo(() => build(state.form, state.counts), [state])

  return { form: state.form, counts: state.counts, setField, changeCount, result }
}

import { useCallback, useMemo, useState } from 'react'

import { works } from '@/entities/work'

import { build, initialForm, kinds, sanitizeCounts, type Counts, type InquiryForm } from './form'

export function useInquiryForm() {
  // 개인작 창의 '이 아바타로 견적 내기'로 오면 (?work=작품 이름) 개인작 · 작품 이름 · 아바타에 든 옵션(전부 체크)을 미리 채움
  // 안내 '구성과 가격'의 문의 버튼으로 오면 (?kind=debut|single) 그 작업을 골라 둠
  const [state, setState] = useState<{ form: InquiryForm; counts: Counts }>(() => {
    const q = new URLSearchParams(window.location.search)
    const work = q.get('work')?.trim()
    if (work) {
      const w = works.find((x) => x.title === work && x.status !== 'sold')
      const bundle = w?.includedOptions ?? []
      const bundleFree = w?.freeOptions ?? []
      return { form: { ...initialForm, kind: 'personal', work, bundle, bundleOn: bundle, bundleFree }, counts: {} }
    }
    const kind = kinds.find((k) => k.value === q.get('kind'))?.value
    return { form: kind ? { ...initialForm, kind } : initialForm, counts: {} }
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

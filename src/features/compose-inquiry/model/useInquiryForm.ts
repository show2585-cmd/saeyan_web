import { useCallback, useMemo, useState } from 'react'

import { build, initialForm, sanitizeCounts, type Counts, type InquiryForm } from './form'

export function useInquiryForm() {
  const [state, setState] = useState<{ form: InquiryForm; counts: Counts }>({ form: initialForm, counts: {} })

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

import { useCallback, useMemo, useState } from 'react'

import { addLinkItems, mergePicksInto, pickedIdsIn, removeLinkItems, type OwnedItemId } from '@/entities/booth-item'
import { optionGroups } from '@/entities/commission'
import { works } from '@/entities/work'

import { build, initialForm, kinds, sanitizeCounts, type Counts, type InquiryForm } from './form'

/** 주소로 미리 채울 양식 */
function initialState(): { form: InquiryForm; counts: Counts } {
  const q = new URLSearchParams(window.location.search)
  // 보유 상품 페이지에서 하트로 담은 상품은 상품 링크 칸에 미리 넣음
  const links = mergePicksInto(initialForm.links)
  // 개인작 창의 '이 아바타로 견적 내기'로 오면 (?work=작품 이름) 개인작 · 작품 이름 · 아바타에 든 옵션(전부 체크)을 미리 채움
  const work = q.get('work')?.trim()
  if (work) {
    const found = works.find((x) => x.title === work)
    // 예약중·판매 완료 작품은 주소로 와도 고르지 않음
    if (found?.status === 'reserved' || found?.status === 'sold') return { form: { ...initialForm, links, kind: 'personal' }, counts: {} }
    const w = found
    const bundle = w?.includedOptions ?? []
    const bundleFree = w?.freeOptions ?? []
    return { form: { ...initialForm, links, kind: 'personal', work, bundle, bundleOn: bundle, bundleFree }, counts: {} }
  }
  // 안내 '구성과 가격'의 문의 버튼으로 오면 (?kind=debut|single) 그 작업을 골라 둠
  const kind = kinds.find((k) => k.value === q.get('kind'))?.value
  return { form: kind ? { ...initialForm, links, kind } : { ...initialForm, links }, counts: {} }
}

export function useInquiryForm() {
  const [state, setState] = useState(initialState)

  const setField = useCallback(<K extends keyof InquiryForm>(key: K, value: InquiryForm[K]) => {
    setState((s) => {
      const form = { ...s.form, [key]: value }
      // 손으로 뺀 예시 상품은 잊음 (나중에 직접 다시 담으면 손님이 담은 상품으로 봄)
      if (key === 'links') {
        const now = pickedIdsIn(form.links)
        form.outfitItems = form.outfitItems.filter((id) => now.includes(id))
      }
      // 작품이나 작업 종류를 바꾸면 이전 작품의 예시 구성은 뺌
      if ((key === 'work' || key === 'kind') && s.form[key] !== value) {
        form.links = removeLinkItems(form.links, form.outfitItems)
        form.outfitItems = []
      }
      return { form, counts: sanitizeCounts(form, s.counts) }
    })
  }, [])

  /** 예시 구성 담기 (먼저 담은 구성은 이걸로 바뀜) · 다 담겨 있으면 빼기 */
  const toggleOutfit = useCallback((ids: OwnedItemId[]) => {
    setState((s) => {
      const now = pickedIdsIn(s.form.links)
      if (ids.every((id) => now.includes(id)))
        return { ...s, form: { ...s.form, links: removeLinkItems(s.form.links, ids), outfitItems: s.form.outfitItems.filter((id) => !ids.includes(id)) } }
      const rest = removeLinkItems(s.form.links, s.form.outfitItems)
      const kept = pickedIdsIn(rest)
      return { ...s, form: { ...s.form, links: addLinkItems(rest, ids), outfitItems: ids.filter((id) => !kept.includes(id)) } }
    })
  }, [])

  /** 예시 상품 하나만 담기 · 빼기. 여기서 담은 것도 예시 구성이라 작품을 바꾸면 같이 빠짐 */
  const toggleOutfitItem = useCallback((id: OwnedItemId) => {
    setState((s) => {
      const had = pickedIdsIn(s.form.links).includes(id)
      const others = s.form.outfitItems.filter((x) => x !== id)
      return { ...s, form: { ...s.form, links: had ? removeLinkItems(s.form.links, [id]) : addLinkItems(s.form.links, [id]), outfitItems: had ? others : [...others, id] } }
    })
  }, [])

  const changeCount = useCallback((key: string, delta: number) => {
    setState((s) => {
      const [gi, ri] = key.split('-').map(Number)
      const cap = optionGroups[gi].rows[ri].name.includes('당 1개') ? 1 : Infinity
      const counts = { ...s.counts, [key]: Math.min(cap, Math.max(0, (s.counts[key] || 0) + delta)) }
      return { form: s.form, counts: sanitizeCounts(s.form, counts) }
    })
  }, [])

  const result = useMemo(() => build(state.form, state.counts), [state])

  return { form: state.form, counts: state.counts, setField, toggleOutfit, toggleOutfitItem, changeCount, result }
}

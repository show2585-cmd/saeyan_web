import { InfoHint } from '@/shared/ui'

import { glossary, type GlossaryTerm } from '../model/glossary'

/** 용어 옆 ? 아이콘. 누르거나 마우스를 올리면 설명이 뜸 */
export function TermHint({ term, className }: { term: GlossaryTerm | undefined; className?: string }) {
  if (!term) return null
  return <InfoHint title={term} className={className}>{glossary[term]}</InfoHint>
}

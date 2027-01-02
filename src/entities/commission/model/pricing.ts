import { queryClient } from '@/shared/api'

import { pricingQuery } from '../api/queries'
import { savedPricing } from './pricing-saved'
import type { OptionGroup, PlatformPrice, PricingData, SingleType } from './types'

/**
 * 가격 · 옵션 · 할인은 Supabase의 commission_* 표에서 고칩니다.
 * 앱을 띄우기 전에 DB에서 받아 둔 값(main.tsx)을 쓰고, 못 받았으면 빌드할 때 저장해 둔 값(pricing-saved.ts)을 씀.
 */
const data: PricingData = queryClient.getQueryData(pricingQuery.queryKey) ?? savedPricing

/** 직거래 가격: 아트머그 커미션 페이지보다 싸게 (추가 옵션 가격은 같음) */
export const sets: Record<'debut' | 'personal', { label: string; list: PlatformPrice[] }> = {
  debut: { label: '데뷔세트', list: data.sets.debut },
  // 데뷔세트 가격 + 반응형 눈웃음 + 추가 표정 2종 (개인작에 이미 작업해 둠)
  personal: { label: '개인작', list: data.sets.personal },
}

export const singleTypes: SingleType[] = data.singles

/** 데뷔세트 구성 (원본 사이트 SETS.debut의 items · note · 프로그램별 물리 · 그림자 · 제공 파일) */
export const setIncludes = ['블렌더 성형', 'ARKit 52 페이셜', '전용 헤어 · 의상 각 1', '뽀잉눈', '특수 표정 3종 (하트 · 반짝 · 빙글)'] as const
export const setNotes = ['가슴 물리는 별도 옵션이에요.', 'BOOTH 상품 구매 비용은 포함되지 않아요.', '특수 표정 모양은 베이스 아바타마다 달라질 수 있어요.'] as const
export const programFeatures: Record<PlatformPrice['name'], { physics: string; shadow: string; file: string; extra?: string }> = {
  VSF: { physics: '상반신 물리', shadow: '실시간 그림자', file: 'VSF(VSeeFace) 파일 제공' },
  Meligo: { physics: '전신 물리', shadow: '페이크 쉐도우', file: 'Meligo 파일 제공' },
  Warudo: { physics: '전신 물리', shadow: '페이크 쉐도우', file: 'Warudo 기본 씬 파일 제공' },
}
/** 개인작 안내 (원본 사이트 '개인작 구매 안내') */
export const personalNotes = [
  '성형과 페이셜이 이미 완성되어 있어 작업 기간이 단축돼요.',
  '성형과 페이셜은 작업 오류를 제외하고 수정할 수 없어요.',
  '데뷔세트 구성 + 반응형 눈웃음 + 추가 표정 2종',
  '전용 헤어 1개와 전용 의상 1개의 적용 작업이 포함되며, 이미지 속 헤어, 의상, 색상은 예시예요.',
  '판매된 개인작은 포트폴리오에 계속 공개되며, 비공개를 원하시면 포트폴리오 비공개 옵션을 추가해 주세요.',
] as const

/** 문의 양식에서 수량을 고를 수 있는 추가 옵션 (가격이 정해진 항목만) */
export const optionGroups: OptionGroup[] = data.groups

export const HAIR_COLOR_STYLES = ['투톤 · 브릿지 · 그라데이션 (색상 1개)']

/** 데뷔세트 · 개인작에 기본 포함된 옵션. 개인작 아바타에 이미 들어간 옵션은 작품마다 따로(works.ts includedOptions) */
export function setInclusion(name: string, kind: string): string {
  if (kind !== 'debut' && kind !== 'personal') return ''
  if (name === '뽀잉눈' || name === '실시간 그림자' || name === '페이크 쉐도우') return '포함'
  if (kind === 'personal' && name === '반응형 눈웃음') return '포함'
  return ''
}

/** 옵션 이름으로 가격 찾기 */
export function optionPrice(name: string): number {
  for (const g of optionGroups) for (const r of g.rows) if (r.name === name) return r.price
  return 0
}

/** 옵션 이름 → 작업물(연출 예시) id. 그 id의 작업물이 works에 올라가야 '예시 보기'가 뜸 */
export function exampleWorkId(name: string): string | null {
  const map: Record<string, string> = {
    'MagicaCloth2 의상 · 복잡 (1개)': 'magica',
    뽀잉눈: 'eye-jiggle',
    '헤어 스텐실 (헤어 1개)': 'hair-stencil',
    '실시간 그림자': 'realtime-shadow',
    '페이크 쉐도우': 'shadow',
    '반응형 눈웃음': 'eye-smile',
    '동물 귀 페이셜 연동': 'ear-pendulum',
    '투톤 · 브릿지 · 그라데이션 (색상 1개)': 'haircolor',
    '특수 표정 (1개)': 'special-expression',
    'PotaToon 변환': 'potatoon',
    AFK: 'afk',
    '이모션 팝': 'emotion-pop',
    '흐르는 눈물': 'flow-tear',
  }
  return map[name] ?? null
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

/** 오픈 할인 이벤트 (데뷔세트 · 개인작). DB에서 0으로 두면 가격 표시와 견적에서 함께 빠져요 */
export const OPEN_DISCOUNT = data.openDiscount
export const REVIEW_DISCOUNT = data.reviewDiscount

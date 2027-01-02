export interface PlatformPrice {
  name: 'VSF' | 'Meligo' | 'Warudo'
  price: number
}

export interface SingleType {
  label: string
  /** 문의 글에 들어가는 이름 */
  work: string
  desc: string
  price: number
}

export interface OptionRow {
  name: string
  desc?: string
  price: number
}

export interface OptionGroup {
  /** 아직 받지 않는 작업: 가격 대신 준비중, 문의 양식에서는 고를 수 없음 */
  soon?: boolean
  title: string
  rows: OptionRow[]
}

/** DB에서 한 번에 읽는 가격 전체 (Supabase commission_pricing) */
export interface PricingData {
  /** 오픈 할인 (데뷔세트 · 개인작). 0이면 가격 표시와 견적에서 함께 빠짐 */
  openDiscount: number
  /** 후기 할인 */
  reviewDiscount: number
  sets: Record<'debut' | 'personal', PlatformPrice[]>
  singles: SingleType[]
  groups: OptionGroup[]
}

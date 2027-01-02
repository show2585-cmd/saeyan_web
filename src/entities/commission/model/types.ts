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

export interface Faq {
  q: string
  a: string
  /** 답 아래에 붙일 것. owned: 보유 상품 링크, markets: 신청 사이트 버튼 */
  link?: 'owned' | 'markets'
  /** 챗봇이 이 질문으로 알아들을 말. 없으면 챗봇은 이 질문을 안 씀 */
  keywords?: string[]
}

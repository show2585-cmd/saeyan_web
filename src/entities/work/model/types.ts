/** 판매중 · 예약중 · 판매 완료 */
export type WorkStatus = 'available' | 'reserved' | 'sold'

export type WorkKind = 'personal' | 'commission' | 'example'

export interface WorkImage {
  /** 이미지. 영상이 있으면 영상의 대표 이미지(poster) */
  src: string
  /** 화면 일부를 자른 사진·영상의 원본 폭. PC에서 이보다 크게 늘리지 않음 */
  maxWidth?: number
  /** 상세 창에서 재생할 영상 */
  video?: string
  caption?: string
}

/** 작품 사진에 쓴 상품 묶음 */
export interface WorkOutfit {
  id: number
  workId: string
  name: string
  /** 보유 상품 번호 (booth_items 표의 id) */
  itemIds: string[]
}

export interface Work {
  id: string
  title: string
  kind: WorkKind
  /** 개인작 판매 상태. Supabase의 work_status 표에서 고침 (표에 없는 작품만 여기 적은 값을 씀) */
  status?: WorkStatus
  /** 개인작 예시 구성. Supabase의 work_outfits 표에서 옴 (관리자 페이지에서 고침) */
  outfits?: WorkOutfit[]
  /** 사용한 BOOTH 베이스 아바타 */
  base?: string
  /** 베이스 아바타 BOOTH 링크 (상세 창에서만 보여 줌) */
  baseUrl?: string
  cover: string
  /** 목록 카드에서 자동 반복 재생할 짧은 영상 (cover가 첫 장면) */
  preview?: string
  /** 반복 영상에만 주는 클래스 (영상 속 위치 보정) */
  previewClass?: string
  /** 목록에서 표지 이미지 맞춤. 가로로 긴 이미지는 contain */
  coverFit?: 'cover' | 'contain' | 'bottom'
  /** 배경이 투명한 사진 (헤어 예시): 검은 바탕 대신 연한 하늘빛 바탕에 보여 줌 (커미션 페이지와 같게) */
  transparent?: boolean
  /** 영상 배경이 투명: .mp4(사파리용 색+투명도)와 같은 이름의 .webm */
  alpha?: boolean
  /** 메인에 돌아가며 나올 투명 사진. 첫 장은 정면, 모두 같은 크기(1200x1028) */
  heroStills?: string[]
  /** 메인 사진 속 캐릭터가 치우친 만큼 옮김(%) */
  heroShift?: number
  /** 작품끼리 머리 크기를 맞추는 배율(아래 가운데 기준) */
  heroScale?: number
  /** 작품끼리 눈높이를 맞추려고 아래로 내리는 정도(%) */
  heroDrop?: number
  /** 연출 예시 주제 (커미션 페이지 옵션 예시와 같은 구분) */
  category?: ExampleCategory
  images: WorkImage[]
  /** 있으면 상세 창에서 이 예시들(id)을 옆으로 나란히 보여 줌 */
  compare?: string[]
  description: string
  /** 개인작 아바타에 이미 들어간 옵션 (옵션 이름). 이 아바타로 견적 낼 때 맨 위에 체크된 채로 보여 줌 */
  includedOptions?: string[]
  /** includedOptions 중 금액 없이 들어가는 것 */
  freeOptions?: string[]
}

/** 커미션 페이지 옵션 예시 순서 그대로 */
export const exampleCategories = ['물리', '외형 · 연출', '표정', '텍스쳐'] as const
export type ExampleCategory = (typeof exampleCategories)[number]

export const workKindLabel: Record<WorkKind, string> = {
  personal: '작업물',
  commission: '의뢰작',
  example: '옵션 예시',
}

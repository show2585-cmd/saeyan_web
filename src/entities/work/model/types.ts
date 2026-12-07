export type WorkKind = 'personal' | 'example'

export interface WorkImage {
  /** 이미지. 영상이 있으면 영상의 대표 이미지(poster) */
  src: string
  /** 상세 창에서 재생할 영상 */
  video?: string
  caption?: string
}

export interface Work {
  id: string
  title: string
  kind: WorkKind
  /** 개인작 판매 상태 */
  status?: 'available' | 'sold'
  /** 사용한 BOOTH 베이스 아바타 */
  base?: string
  cover: string
  /** 목록 카드에서 자동 반복 재생할 짧은 영상 (cover가 첫 장면) */
  preview?: string
  /** 목록에서 표지 이미지 맞춤. 가로로 긴 이미지는 contain */
  coverFit?: 'cover' | 'contain'
  /** 연출 예시 주제 (커미션 페이지 옵션 예시와 같은 구분) */
  category?: ExampleCategory
  images: WorkImage[]
  description: string
}

/** 커미션 페이지 옵션 예시 순서 그대로 */
export const exampleCategories = ['물리', '외형 · 연출', '특수 표정', '텍스쳐'] as const
export type ExampleCategory = (typeof exampleCategories)[number]

export const workKindLabel: Record<WorkKind, string> = {
  personal: '개인작',
  example: '연출 예시',
}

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
  images: WorkImage[]
  description: string
}

export const workKindLabel: Record<WorkKind, string> = {
  personal: '개인작',
  example: '연출 예시',
}

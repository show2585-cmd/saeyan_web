/** 보유 상품 탭. 메이크업 + 눈 세트처럼 여러 개에 들어갈 수 있음 */
export type BoothTab = 'avatar' | 'hair' | 'outfit' | 'makeup' | 'eye' | 'etc'

export type OwnedItemId = number | `eden:${number}` | `vtyle:${number}`

export interface BoothItem {
  /** BOOTH는 기존 숫자 ID, EDEN · VTYLE은 플랫폼 이름을 포함한 ID */
  id: OwnedItemId
  name: string
  /** 제작자(상점) 이름 */
  shop: string
  /** 상품 썸네일 주소 */
  thumb: string
  /** 출시일 YYYY-MM-DD. 최신순 정렬에만 씀 (화면에 안 보임) */
  released: string
  tabs: BoothTab[]
  /** 대응 아바타 한글 이름. 아바타별 파일이 없는 상품은 빈 배열 */
  avatars: string[]
  /** 대응 아바타 수 ("14종") */
  avatarCount: number
  /** 무료 상품 */
  free?: boolean
  /** 모든 아바타에 쓸 수 있음 (아바타 필터에 항상 나옴) */
  allAvatars?: boolean
  /** 썸네일에 붙일 주의 표시 (방송 허가 필요 등) */
  note?: string
}

export const boothTabs: { value: 'all' | BoothTab; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'avatar', label: '아바타' },
  { value: 'hair', label: '헤어' },
  { value: 'outfit', label: '의상' },
  { value: 'makeup', label: '메이크업' },
  { value: 'eye', label: '눈' },
  { value: 'etc', label: '기타' },
]

export const boothUrl = (id: number) => `https://booth.pm/ko/items/${id}`

export function ownedItemUrl(id: OwnedItemId): string {
  if (typeof id === 'number') return boothUrl(id)
  const no = id.split(':')[1]
  return id.startsWith('vtyle:') ? `https://shop.vtyle.com/products/${no}?hl=ko` : `https://eden-world.net/ko/market/${no}`
}

export const ownedShopLabel = (item: BoothItem) =>
  typeof item.id === 'string' ? `${item.id.startsWith('vtyle:') ? 'VTYLE' : 'EDEN'} · ${item.shop}` : item.shop

/** 문의 링크에서 플랫폼별 상품 ID를 읽음 */
export function ownedItemIdOf(line: string): OwnedItemId | undefined {
  const eden = line.match(/https?:\/\/(?:www\.)?eden-world\.net\/(?:[a-z-]+\/)?market\/(\d+)(?=$|[/?#\s])/i)
  if (eden) return `eden:${Number(eden[1])}`
  const vtyle = line.match(/https?:\/\/shop\.vtyle\.com\/(?:[a-z-]+\/)?products\/(\d+)(?=$|[/?#\s])/i)
  return vtyle ? `vtyle:${Number(vtyle[1])}` : boothIdOf(line) || undefined
}

/** 링크 한 줄에서 BOOTH 상품 번호 읽기 (booth.pm/ko/items/1 · 상점.booth.pm/items/1 모두) */
export function boothIdOf(line: string): number {
  const m = line.match(/booth\.pm\/(?:[a-z-]+\/)?items\/(\d+)/i)
  return m ? Number(m[1]) : 0
}

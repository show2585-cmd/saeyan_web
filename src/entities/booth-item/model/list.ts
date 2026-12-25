import { OWNED_BASE } from '@/shared/config/owned'

import { boothItems as saved } from './items'
import type { BoothItem } from './types'

declare global {
  interface Window {
    OWNED_ITEMS?: BoothItem[]
  }
}

/** 커미션 페이지에서 읽어 온 목록. 못 읽었으면 빌드할 때 저장해 둔 목록(items.ts) */
export const boothItems: BoothItem[] = window.OWNED_ITEMS?.length
  ? window.OWNED_ITEMS.map((item) =>
      item.thumb.startsWith('http') ? item : { ...item, thumb: OWNED_BASE + item.thumb },
    )
  : saved

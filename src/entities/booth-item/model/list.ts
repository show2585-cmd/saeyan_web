import { queryClient } from '@/shared/api'

import { boothItemsQuery } from '../api/queries'
import { boothItems as saved } from './items'
import type { BoothItem } from './types'

const loaded = queryClient.getQueryData(boothItemsQuery.queryKey)

/** 앱을 띄우기 전에 DB에서 받아 둔 목록(main.tsx). 못 받았으면 빌드할 때 저장해 둔 목록(items.ts) */
export const boothItems: BoothItem[] = loaded?.length ? loaded : saved

/** DB의 상품 번호(글자) → 보유 상품. 지우거나 숨긴 상품은 빠짐 */
export const ownedItemsOf = (ids: string[]): BoothItem[] =>
  ids.map((id) => boothItems.find((b) => String(b.id) === id)).filter((b) => b !== undefined)

import { queryClient } from '@/shared/api'

import { boothItemsQuery } from '../api/queries'
import { boothItems as saved } from './items'
import type { BoothItem } from './types'

const loaded = queryClient.getQueryData(boothItemsQuery.queryKey)

/** 앱을 띄우기 전에 DB에서 받아 둔 목록(main.tsx). 못 받았으면 빌드할 때 저장해 둔 목록(items.ts) */
export const boothItems: BoothItem[] = loaded?.length ? loaded : saved

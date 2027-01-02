import { QueryClient } from '@tanstack/react-query'

// 상품 · 가격은 자주 바뀌지 않아서 5분 동안은 다시 받지 않음
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false } },
})

import { OPEN_DISCOUNT, REVIEW_DISCOUNT } from '@/entities/commission'

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

/** 모든 페이지 맨 위 할인 띠. 할인 값을 0으로 두면 그 문구가 빠져요 */
export function EventStrip() {
  if (!OPEN_DISCOUNT && !REVIEW_DISCOUNT) return null
  return (
    <p className="dark:text-foreground flex flex-col items-center gap-x-6 gap-y-1 bg-[#cdeaf3] px-4 py-2.5 text-center text-xs font-bold text-[#2c3760] sm:flex-row sm:flex-wrap sm:justify-center sm:text-[13px] dark:bg-[#22344a]">
      {OPEN_DISCOUNT > 0 && (
        <>
          <span>오픈 할인 이벤트</span>
          <span>데뷔세트 · 개인작 {won(OPEN_DISCOUNT)} 할인</span>
        </>
      )}
      {REVIEW_DISCOUNT > 0 && (
        <span>
          후기 작성 약속 시 {won(REVIEW_DISCOUNT)} 추가 할인 <small className="text-[11.5px] font-medium">(최종 결제 10만 원 이상)</small>
        </span>
      )}
    </p>
  )
}

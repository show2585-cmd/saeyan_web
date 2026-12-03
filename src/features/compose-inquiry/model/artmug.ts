import { site } from '@/shared/config'
import { toastComingSoon } from '@/shared/ui'

const ARTMUG_ORIGIN = 'https://artmug.kr'
export const UNAVAILABLE_MSG = '문의창을 열 수 없습니다. 복사한 양식은 이용 중인 문의 채널에 붙여 넣어 주세요.'

/**
 * '작가에게 문의하기'
 * - 아트머그 페이지 안(iframe)에 들어가 있으면: 원본처럼 부모 창에 문의창을 열어 달라고 요청
 *   1.2초 안에 열렸다는 답이 없으면 onUnavailable 호출
 * - 단독으로 열렸으면: 작가 페이지가 있으면 새 탭으로, 없으면 Coming soon 토스트
 * 돌려주는 함수는 대기 중인 요청을 취소함
 */
export function openArtmugInquiry(onUnavailable: () => void): () => void {
  if (window.parent === window) {
    if (site.links.artmug) window.open(site.links.artmug, '_blank', 'noopener,noreferrer')
    else toastComingSoon()
    return () => {}
  }

  const onMessage = (event: MessageEvent) => {
    if (event.origin !== ARTMUG_ORIGIN || event.source !== window.parent) return
    if (event.data?.saeyanInquiryOpened !== true) return
    cleanup()
  }
  const timer = window.setTimeout(() => {
    cleanup()
    onUnavailable()
  }, 1200)
  function cleanup() {
    window.clearTimeout(timer)
    window.removeEventListener('message', onMessage)
  }
  window.addEventListener('message', onMessage)
  window.parent.postMessage({ saeyanOpenInquiry: true }, ARTMUG_ORIGIN)
  return cleanup
}

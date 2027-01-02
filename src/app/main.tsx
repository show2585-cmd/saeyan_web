import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 목록을 쓰는 화면 코드보다 먼저 받아야 해서 index를 거치지 않고 쿼리만 가져옴
import { boothItemsQuery } from '@/entities/booth-item/api/queries'
import { queryClient } from '@/shared/api'
import { startAnalytics } from '@/shared/lib/analytics'

import './styles/index.css'

startAnalytics()

// 사진·영상 복사 막기: 사진·영상 위에서 우클릭 메뉴(이미지 저장·복사)와 끌어다 놓기 저장을 막음
const isMedia = (t: EventTarget | null) => t instanceof Element && !!t.closest('img, video, canvas, picture')
document.addEventListener('contextmenu', (e) => { if (isMedia(e.target)) e.preventDefault() })
document.addEventListener('dragstart', (e) => { if (isMedia(e.target)) e.preventDefault() })

/** 보유 상품 목록을 DB에서 받아 옴. 1.5초 안에 못 받으면 저장해 둔 목록으로 진행 */
const loadOwnedItems = () =>
  Promise.race([
    queryClient.fetchQuery(boothItemsQuery).catch((e: unknown) => console.warn('보유 상품을 DB에서 못 받음', e)),
    new Promise((done) => window.setTimeout(done, 1500)),
  ])

// 목록을 쓰는 코드는 읽어 올 때 한 번 계산하므로, 목록을 받은 뒤에 앱을 불러옴
loadOwnedItems()
  .then(() => import('./App'))
  .then(({ App }) => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })

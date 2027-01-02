import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 목록을 쓰는 화면 코드보다 먼저 받아야 해서 index를 거치지 않고 쿼리만 가져옴
import { boothItemsQuery } from '@/entities/booth-item/api/queries'
import { faqsQuery, pricingQuery } from '@/entities/commission/api/queries'
import { workOutfitsQuery, workStatusQuery } from '@/entities/work/api/queries'
import { queryClient } from '@/shared/api'
import { startAnalytics } from '@/shared/lib/analytics'

import './styles/index.css'

startAnalytics()

// 사진·영상 복사 막기: 사진·영상 위에서 우클릭 메뉴(이미지 저장·복사)와 끌어다 놓기 저장을 막음
const isMedia = (t: EventTarget | null) => t instanceof Element && !!t.closest('img, video, canvas, picture')
document.addEventListener('contextmenu', (e) => { if (isMedia(e.target)) e.preventDefault() })
document.addEventListener('dragstart', (e) => { if (isMedia(e.target)) e.preventDefault() })

const warn = (e: unknown) => console.warn('DB에서 못 받아 저장된 값을 씀', e)

/** 보유 상품 · 가격 · Q&A · 판매 상태 · 예시 구성을 DB에서 받아 옴. 1.5초 안에 못 받은 것은 저장해 둔 값으로 진행 */
const loadData = () =>
  Promise.race([
    Promise.all([
      queryClient.fetchQuery(boothItemsQuery).catch(warn),
      queryClient.fetchQuery(pricingQuery).catch(warn),
      queryClient.fetchQuery(faqsQuery).catch(warn),
      queryClient.fetchQuery(workStatusQuery).catch(warn),
      queryClient.fetchQuery(workOutfitsQuery).catch(warn),
    ]),
    new Promise((done) => window.setTimeout(done, 1500)),
  ])

// 받은 값을 쓰는 코드는 읽어 올 때 한 번 계산하므로, 다 받은 뒤에 앱을 불러옴
loadData()
  .then(() => import('./App'))
  .then(({ App }) => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })

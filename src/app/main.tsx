import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import './styles/index.css'

// 사진·영상 복사 막기: 사진·영상 위에서 우클릭 메뉴(이미지 저장·복사)와 끌어다 놓기 저장을 막음
const isMedia = (t: EventTarget | null) => t instanceof Element && !!t.closest('img, video, canvas, picture')
document.addEventListener('contextmenu', (e) => { if (isMedia(e.target)) e.preventDefault() })
document.addEventListener('dragstart', (e) => { if (isMedia(e.target)) e.preventDefault() })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

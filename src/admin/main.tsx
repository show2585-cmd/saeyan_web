import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AppProviders } from '@/app/providers'

import '@/app/styles/index.css'
import { AdminApp } from './AdminApp'

// 관리자 페이지(/admin). 방문자용 사이트와 따로 묶여서, 사이트 용량과 방문 기록에 영향을 주지 않음
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AdminApp />
    </AppProviders>
  </StrictMode>,
)

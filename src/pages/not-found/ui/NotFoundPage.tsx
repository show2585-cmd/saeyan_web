import { Link } from 'react-router-dom'

import { routePaths } from '@/shared/config'
import { Button, PageTitle } from '@/shared/ui'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-5 px-5 py-24">
      <PageTitle name="없는 페이지" />
      <h1 className="text-4xl font-bold">없는 페이지예요</h1>
      <p className="text-muted-foreground">주소가 바뀌었거나 잘못 입력됐을 수 있어요.</p>
      <Button asChild>
        <Link to={routePaths.about}>
          <span className="pill-text">홈으로 가기</span>
        </Link>
      </Button>
    </div>
  )
}

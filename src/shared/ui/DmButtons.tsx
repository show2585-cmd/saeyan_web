import { site } from '@/shared/config'
import { cn } from '@/shared/lib'

import { Button } from './button'
import { DiscordIcon } from './SocialLinks'

/**
 * 문의 창구: 디스코드 채팅 하나
 * 주소가 없으면 버튼을 그리지 않아요.
 */
export function DmButtons({ className }: { className?: string }) {
  if (!site.links.discord) return null
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      <Button size="lg" variant="outline" className="rounded-full px-6" asChild>
        <a href={site.links.discord} target="_blank" rel="noreferrer">
          {DiscordIcon}
          <span className="pill-text">디스코드 채팅으로 문의하기</span>
        </a>
      </Button>
    </div>
  )
}

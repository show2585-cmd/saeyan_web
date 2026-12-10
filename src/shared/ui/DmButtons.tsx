import { site } from '@/shared/config'
import { cn } from '@/shared/lib'

import { Button } from './button'
import { DiscordIcon, XIcon } from './SocialLinks'

/**
 * 문의 창구: 디스코드 · X DM. 글자 앞에 각 아이콘 (X는 아이콘이 이름 대신)
 * 주소가 없는 쪽은 버튼을 그리지 않아요.
 */
export function DmButtons({ className, primary }: { className?: string; primary?: 'discord' | 'x' }) {
  const items = [
    { key: 'discord' as const, label: '디스코드로 문의하기', url: site.links.discord, icon: DiscordIcon },
    { key: 'x' as const, label: 'DM으로 문의하기', url: site.links.x, icon: XIcon },
  ].filter((i) => i.url)
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {items.map((i) => (
        <Button
          key={i.key}
          size="lg"
          variant={primary === i.key ? 'default' : 'outline'}
          className="rounded-full px-6"
          asChild
        >
          <a href={i.url ?? '#'} target="_blank" rel="noreferrer">
            {i.icon}
            <span className="pill-text">{i.label}</span>
          </a>
        </Button>
      ))}
    </div>
  )
}

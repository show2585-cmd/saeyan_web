import { site } from '@/shared/config'
import { cn } from '@/shared/lib'

import { Button } from './button'

/**
 * 아트머그 오픈 전 문의 창구: 디스코드 · X DM.
 * 주소가 없는 쪽은 버튼을 그리지 않아요.
 */
export function DmButtons({ className, primary }: { className?: string; primary?: 'discord' | 'x' }) {
  const items = [
    { key: 'discord' as const, label: '디스코드로 문의하기', url: site.links.discord },
    { key: 'x' as const, label: 'X DM으로 문의하기', url: site.links.x },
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
            {i.label}
          </a>
        </Button>
      ))}
    </div>
  )
}

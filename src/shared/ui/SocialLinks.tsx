import { type ReactNode } from 'react'

import { site } from '@/shared/config'
import { cn } from '@/shared/lib'

import { toastComingSoon } from './sonner'

export const XIcon = (
  <svg viewBox="0 0 24 24" aria-hidden className="size-[15px]" fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
)

export const DiscordIcon = (
  <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="currentColor">
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.009c.12.099.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029ZM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.42 0-1.333.956-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.086-2.157-2.42 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419Z" />
  </svg>
)

interface Channel {
  key: string
  label: string
  url: string | null
  icon: ReactNode
  /** 주소가 없을 때: 'soon'이면 흐리게 보여 주고 누르면 안내, 'hide'면 아예 숨김 */
  whenEmpty: 'soon' | 'hide'
}

/** 바깥 채널. 순서대로 보여요. 주소가 없는 채널은 숨겨져요 */
const channels: Channel[] = [
  { key: 'x', label: 'X', url: site.links.x, icon: XIcon, whenEmpty: 'hide' },
  { key: 'discord', label: '디스코드', url: site.links.discord, icon: DiscordIcon, whenEmpty: 'hide' },
]

/** X · 디스코드 아이콘 링크. 이름은 마우스를 올리면 보이고, 화면 읽기에도 읽혀요 */
export function SocialLinks({ className }: { className?: string }) {
  const shown = channels.filter((ch) => ch.url || ch.whenEmpty === 'soon')
  return (
    <ul aria-label="새얀 채널" className={cn('flex flex-wrap gap-2', className)}>
      {shown.map((ch) => {
        const soon = !ch.url
        const name = soon ? `${ch.label} (준비 중)` : ch.label
        return (
          <li key={ch.key}>
            <a
              href={ch.url ?? '#'}
              {...(ch.url ? { target: '_blank', rel: 'noreferrer' } : {})}
              aria-label={name}
              title={name}
              onClick={(e) => {
                if (ch.url) return
                e.preventDefault()
                toastComingSoon(`${ch.label} 페이지를 준비하고 있어요. 조금만 기다려 주세요.`)
              }}
              className={cn(
                'bg-card text-foreground grid size-9 place-items-center rounded-full border transition-colors',
                'hover:border-foreground/40 focus-visible:ring-ring outline-none focus-visible:ring-2',
                soon && 'text-muted-foreground border-dashed',
              )}
            >
              {ch.icon}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

import { Moon, Sun } from 'lucide-react'

import { cn, toggleTheme, useTheme } from '@/shared/lib'

/** 머리글 라이트 · 다크 버튼: 지금이 라이트면 달(다크로), 다크면 해(라이트로) */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme()
  const label = theme === 'dark' ? '라이트 모드로 보기' : '다크 모드로 보기'
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'text-muted-foreground hover:text-foreground focus-visible:ring-ring grid size-10 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2',
        className,
      )}
    >
      <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
    </button>
  )
}

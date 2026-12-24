import { Menu } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

import { site } from '@/shared/config'
import { cn } from '@/shared/lib'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger, SocialLinks } from '@/shared/ui'

import { ThemeToggle } from './ThemeToggle'

interface MobileNavProps {
  items: { to: string; label: string }[]
  className?: string
}

/** 휴대폰 머리글: 햄버거 버튼 → 오른쪽에서 나오는 메뉴 시트 (메뉴를 누르면 닫힘) */
export function MobileNav({ items, className }: MobileNavProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="메뉴 열기"
        className={cn(
          'text-foreground hover:bg-muted focus-visible:ring-ring -mr-2 grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2',
          className,
        )}
      >
        <Menu aria-hidden className="size-6" strokeWidth={1.9} />
      </SheetTrigger>
      <SheetContent>
        <div className="border-b px-6 pt-6 pb-5">
          <SheetTitle className="site-name">{site.name}</SheetTitle>
          <SheetDescription className="mt-1">{site.tagline}</SheetDescription>
        </div>

        <nav aria-label="주 메뉴" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex h-12 items-center gap-3 rounded-xl px-3 text-[17px] transition-colors',
                      isActive ? 'bg-accent text-foreground font-bold' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        aria-hidden
                        className={cn('h-5 w-[3px] rounded-full', isActive ? 'opacity-100' : 'opacity-0')}
                        style={{ background: 'var(--point)' }}
                      />
                      {item.label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-between gap-3 border-t px-5 py-4">
          <SocialLinks />
          <ThemeToggle className="bg-card text-foreground size-10 border" />
        </div>
      </SheetContent>
    </Sheet>
  )
}

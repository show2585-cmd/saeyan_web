import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { routePaths, site } from '@/shared/config'
import { cn } from '@/shared/lib'
import { SocialLinks } from '@/shared/ui'

import { EventStrip } from './EventStrip'
import { FloatingAssistant } from './FloatingAssistant'
import { MobileNav } from './MobileNav'
import { ScrollToTop } from './ScrollToTop'
import { ThemeToggle } from './ThemeToggle'
import { useBottomLift } from './useBottomLift'

const nav: { to: string; label: string }[] = [
  { to: routePaths.about, label: '홈' },
  { to: routePaths.works, label: '포트폴리오' },
  { to: routePaths.guide, label: '안내' },
  { to: routePaths.owned, label: '보유 상품' },
  { to: routePaths.contact, label: '문의' },
]

export function SiteLayout() {
  const { pathname, hash } = useLocation()
  const { lift, scrolled } = useBottomLift()
  // 페이지 이동 시 맨 위로, 주소에 #이 있으면 그 칸으로 (예: 홈 구성 카드 → 안내 #plan-debut)
  useEffect(() => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        본문으로 건너뛰기
      </a>
      <EventStrip />
      {/* 홈은 남색 머리(첫 화면과 이어짐), 나머지는 밝은 머리 */}
      <header className={cn('sticky top-0 z-40 border-b', pathname === routePaths.about ? 'navy-top' : 'bg-background/85 backdrop-blur')}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          {/* 로고는 오른쪽 클릭 · 끌기 · 선택으로 복사 · 저장하지 못하게 막음 */}
          <Link
            to={routePaths.about}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 rounded-md select-none [-webkit-touch-callout:none]"
          >
            {/* 고양이 사인 로고: 마스크로 그려서 글자색(라이트 남색 · 다크 밝은 색)을 그대로 따라감 */}
            <span aria-hidden className="logo-cat bg-foreground block h-[34px] w-[46px]" />
            <span className="site-name text-lg">{site.name}</span>
          </Link>
          {/* 휴대폰: 햄버거 메뉴 → 옆 시트 */}
          <MobileNav items={nav} className="sm:hidden" />
          <div className="flex items-center gap-2 max-sm:hidden">
            <nav aria-label="주 메뉴">
              <ul className="flex gap-2">
                {nav.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        cn(
                          'relative block min-w-14 rounded-md px-3 py-2 text-center text-[15px] transition-colors',
                          isActive ? 'text-foreground font-semibold' : 'text-muted-foreground hover:text-foreground',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {item.label}
                          {isActive && (
                            <span
                              aria-hidden
                              className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-full"
                              style={{ background: pathname === routePaths.about ? '#a8ddeb' : '#8ed0e0' }}
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <ScrollToTop show={scrolled} lift={lift} />
      <FloatingAssistant lift={lift} />

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 py-8 pr-24 pl-5 text-sm min-[1320px]:pr-5">
          <p>
            © {new Date().getFullYear()} {site.nameEn}
          </p>
          <div className="flex items-center gap-2">
            <SocialLinks />
          </div>
        </div>
      </footer>
    </div>
  )
}

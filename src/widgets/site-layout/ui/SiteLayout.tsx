import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { routePaths, site } from '@/shared/config'
import { cn } from '@/shared/lib'
import { SocialLinks } from '@/shared/ui'

import { ScrollToTop } from './ScrollToTop'
import { ThemeToggle } from './ThemeToggle'

const nav: { to: string; label: string; wideOnly?: boolean }[] = [
  { to: routePaths.about, label: '홈' },
  { to: routePaths.works, label: '포트폴리오' },
  { to: routePaths.guide, label: '안내' },
  // 휴대폰은 머리글 메뉴가 꽉 차서 아래 푸터에 둠
  { to: routePaths.owned, label: '보유 상품', wideOnly: true },
  { to: routePaths.contact, label: '문의' },
]

export function SiteLayout() {
  const { pathname, hash } = useLocation()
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
      <header className="bg-background/85 sticky top-0 z-40 border-b backdrop-blur">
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
          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="주 메뉴">
              <ul className="flex gap-1 sm:gap-2">
                {nav.map((item) => (
                  <li key={item.to} className={cn(item.wideOnly && 'max-sm:hidden')}>
                    <NavLink
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        cn(
                          'relative block min-w-12 rounded-md px-2.5 py-2 text-center text-sm transition-colors sm:min-w-14 sm:px-3 sm:text-[15px]',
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
                              className="absolute inset-x-2.5 -bottom-[13px] h-[3px] rounded-full sm:inset-x-3"
                              style={{ background: 'var(--point)' }}
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            {/* 휴대폰은 머리글 메뉴가 꽉 차서 아래 푸터에 둠 */}
            <ThemeToggle className="max-sm:hidden" />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <ScrollToTop />

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm">
          <p>
            © {new Date().getFullYear()} {site.nameEn}
          </p>
          <div className="flex items-center gap-2">
            <Link
              to={routePaths.owned}
              className="bg-card text-foreground hover:border-foreground/40 inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium sm:hidden"
            >
              <span className="pill-text">보유 상품</span>
            </Link>
            <ThemeToggle className="bg-card text-foreground hover:border-foreground/40 size-9 border sm:hidden" />
            <SocialLinks />
          </div>
        </div>
      </footer>
    </div>
  )
}

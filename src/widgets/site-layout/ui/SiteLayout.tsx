import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { routePaths, site } from '@/shared/config'
import { cn } from '@/shared/lib'
import { ArtmugLink } from '@/shared/ui'

const nav = [
  { to: routePaths.about, label: '작가 소개' },
  { to: routePaths.works, label: '작업물' },
  { to: routePaths.contact, label: '문의' },
]

export function SiteLayout() {
  const { pathname } = useLocation()
  // 페이지 이동 시 맨 위로. 반환값이 cleanup으로 오인되지 않게 블록으로 감쌈
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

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
          <Link to={routePaths.about} className="flex items-center gap-2.5 rounded-md">
            <img src={site.profileImage} alt="" className="size-8 rounded-full border object-cover" />
            <span className="font-heading text-lg font-semibold">{site.name}</span>
          </Link>
          <nav aria-label="주 메뉴">
            <ul className="flex gap-1 sm:gap-2">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      cn(
                        'relative block rounded-md px-2.5 py-2 text-sm transition-colors sm:px-3 sm:text-[15px]',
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
                            style={{ background: 'linear-gradient(90deg, var(--peach), var(--mint))' }}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm">
          <p>© {new Date().getFullYear()} {site.nameEn}</p>
          <ArtmugLink className="hover:text-foreground underline-offset-4 hover:underline">아트머그 작가 페이지</ArtmugLink>
        </div>
      </footer>
    </div>
  )
}

import { PenTool, ScanFace, Shirt } from 'lucide-react'
import { Link } from 'react-router-dom'

import { works, WorkTile } from '@/entities/work'
import { routePaths, site } from '@/shared/config'
import { ArtmugLink, ArtmugNotice, Button, LoopVideo, PageTitle, TiltFrame } from '@/shared/ui'

import { GuideSection } from './GuideSection'
import { PolicySection } from './PolicySection'
import { ProcessSection } from './ProcessSection'

/** 하는 일. 순서는 아래 진행 과정에서 번호로 보여 주므로 여기는 아이콘만 */
const crafts = [
  {
    icon: PenTool,
    title: '성형',
    body: '블렌더에서 베이스 아바타의 눈, 코, 입, 턱선을 다시 다듬어요. 같은 아바타라도 한눈에 다른 사람처럼 보이게 만듭니다.',
  },
  {
    icon: ScanFace,
    title: '페이셜',
    body: 'ARKit 52 쉐이프키를 하나씩 만들어 아이폰 페이스 트래킹에 맞춰요. 눈 깜빡임과 입 모양이 방송 중에 자연스럽게 따라옵니다.',
  },
  {
    icon: Shirt,
    title: '헤어, 의상, 물리',
    body: '고른 헤어와 의상을 체형에 맞게 입히고 흔들림을 설정해요. SpringBone이 기본이고, MagicaCloth2도 적용할 수 있어요.',
  },
]

export function AboutPage() {
  const recent = works.slice(0, 4)

  return (
    <>
      <PageTitle />
      {/* 첫 화면 */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-16 md:pb-24">
        <div className="order-2 md:order-1">
          <h1 className="font-heading text-6xl leading-none font-bold tracking-tight sm:text-7xl md:text-8xl">
            {site.name}
          </h1>
          <p className="font-heading mt-6 max-w-md text-2xl leading-snug sm:text-[28px]">{site.tagline}</p>
          <p className="text-muted-foreground mt-5 max-w-lg leading-relaxed">{site.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link to={routePaths.contact}>작업 문의하기</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to={routePaths.works}>작업물 보기</Link>
            </Button>
          </div>
        </div>

        <div className="order-1 flex justify-center md:order-2 md:justify-end">
          {/* 기울어지는 액자 안에서 페이셜 영상이 반복 재생됨 */}
          {/* 아치 모양 clip-path가 box-shadow를 잘라내므로, 바깥에서 drop-shadow로 모양을 따라 그림자를 줌 */}
          <TiltFrame className="w-[min(78vw,380px)] drop-shadow-[0_22px_28px_rgb(31_43_43/0.28)] dark:drop-shadow-[0_22px_28px_rgb(0_0_0/0.6)]">
            <figure
              className="arch-reveal m-0 rounded-t-[999px] rounded-b-3xl p-[6px]"
              style={{ background: 'var(--hair)' }}
            >
              <LoopVideo
                src={site.heroVideo}
                poster={site.heroImage}
                className="aspect-[4/5] w-full rounded-t-[999px] rounded-b-[20px] bg-black object-cover"
              />
              <figcaption className="sr-only">새얀이 작업한 아바타 마누카 A의 페이셜 영상</figcaption>
            </figure>
          </TiltFrame>
        </div>
      </section>

      {/* 하는 일 */}
      <section className="border-y bg-card" aria-labelledby="crafts-title">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <h2 id="crafts-title" className="text-3xl font-semibold">
            이런 작업을 해요
          </h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {crafts.map((c) => (
              <li key={c.title} className="flex flex-col gap-3">
                <span
                  aria-hidden
                  className="grid size-14 place-items-center rounded-2xl p-[2px]"
                  style={{ background: 'var(--hair)' }}
                >
                  <span className="bg-card grid size-full place-items-center rounded-[14px]">
                    <c.icon className="text-mint-deep size-6" strokeWidth={1.75} />
                  </span>
                </span>
                <h3 className="text-xl font-semibold">{c.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 최근 작업 */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-semibold">최근 작업</h2>
            <Link to={routePaths.works} className="text-mint-deep text-sm font-medium underline-offset-4 hover:underline">
              작업물 전체 보기
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {recent.map((w, i) => (
              <li key={w.id} className={i >= 2 ? (i === 3 ? 'hidden lg:block' : 'max-sm:hidden') : undefined}>
                <Link to={routePaths.works} className="block rounded-2xl" tabIndex={-1} aria-hidden>
                  <WorkTile work={w} className="pointer-events-none" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </section>

      <ProcessSection />
      <PolicySection />
      <GuideSection />

      {/* 문의 안내 */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="flex flex-col gap-6 rounded-3xl border bg-card p-8 sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <img src={site.profileImage} alt="" className="size-20 shrink-0 rounded-full border object-cover" />
            <div className="flex-1">
              <h2 className="text-2xl font-semibold">문의는 아트머그로 받아요</h2>
              <p className="text-muted-foreground mt-2">{site.replyHours}.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" variant="outline" asChild>
                <ArtmugLink>아트머그에서 문의하기</ArtmugLink>
              </Button>
              <Button size="lg" asChild>
                <Link to={routePaths.contact}>예상 견적 내 보기</Link>
              </Button>
            </div>
          </div>
          <ArtmugNotice />
        </div>
      </section>
    </>
  )
}

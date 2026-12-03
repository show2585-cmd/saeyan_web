import { Link } from 'react-router-dom'

import { works, WorkTile } from '@/entities/work'
import { routePaths, site } from '@/shared/config'
import { Button, PageTitle } from '@/shared/ui'

/** 작업 순서대로 진행되는 단계라 번호를 붙임 */
const crafts = [
  {
    title: '성형',
    body: '블렌더에서 베이스 아바타의 눈, 코, 입, 턱선을 다시 다듬어요. 같은 아바타라도 한눈에 다른 사람처럼 보이게 만듭니다.',
  },
  {
    title: '페이셜',
    body: 'ARKit 52 쉐이프키를 하나씩 만들어 아이폰 페이스 트래킹에 맞춰요. 눈 깜빡임과 입 모양이 방송 중에 자연스럽게 따라옵니다.',
  },
  {
    title: '헤어, 의상, 물리',
    body: '고른 헤어와 의상을 체형에 맞게 입히고 흔들림을 설정해요. SpringBone이 기본이고, MagicaCloth2도 적용할 수 있어요.',
  },
]

const environment = [
  { term: '지원 프로그램', desc: site.programs.join(', ') },
  { term: '쉐이더', desc: 'lilToon' },
  { term: '페이셜 권장 기기', desc: 'Face ID가 있는 아이폰이나 아이패드' },
  { term: '진행 중 소통', desc: '디스코드에서 단계마다 확인받아요' },
]

export function AboutPage() {
  const recent = works.slice(0, 3)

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
          <div
            className="arch-reveal w-[min(78vw,380px)] rounded-t-[999px] rounded-b-3xl p-[6px]"
            style={{ background: 'var(--hair)' }}
          >
            <img
              src={site.heroImage}
              alt="새얀이 작업한 아바타 마누카 A의 얼굴"
              className="aspect-[4/5] w-full rounded-t-[999px] rounded-b-[20px] bg-black object-cover"
            />
          </div>
        </div>
      </section>

      {/* 하는 일 */}
      <section className="border-y bg-card" aria-labelledby="crafts-title">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <h2 id="crafts-title" className="text-3xl font-semibold">
            이런 작업을 해요
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {crafts.map((c, i) => (
              <li key={c.title} className="flex flex-col gap-3">
                <span aria-hidden className="font-heading text-mint-deep text-5xl font-bold">
                  {i + 1}
                </span>
                <h3 className="text-xl font-semibold">{c.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 최근 작업 + 작업 환경 */}
      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-16 md:py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-semibold">최근 작업</h2>
            <Link to={routePaths.works} className="text-mint-deep text-sm font-medium underline-offset-4 hover:underline">
              작업물 전체 보기
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {recent.map((w, i) => (
              <li key={w.id} className={i === 2 ? 'max-sm:hidden' : undefined}>
                <Link to={routePaths.works} className="block rounded-2xl" tabIndex={-1} aria-hidden>
                  <WorkTile work={w} className="pointer-events-none" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-3xl font-semibold">작업 환경</h2>
          <dl className="mt-8 divide-y border-y">
            {environment.map((e) => (
              <div key={e.term} className="grid grid-cols-[8rem_1fr] gap-4 py-4">
                <dt className="text-muted-foreground text-sm">{e.term}</dt>
                <dd className="m-0">{e.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 문의 안내 */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="flex flex-col items-start gap-6 rounded-3xl border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
          <img src={site.profileImage} alt="" className="size-20 shrink-0 rounded-full border object-cover" />
          <div className="flex-1">
            <h2 className="text-2xl font-semibold">문의는 아트머그로 받아요</h2>
            <p className="text-muted-foreground mt-2">{site.replyHours}.</p>
          </div>
          <Button size="lg" asChild>
            <Link to={routePaths.contact}>문의 메시지 만들기</Link>
          </Button>
        </div>
      </section>
    </>
  )
}

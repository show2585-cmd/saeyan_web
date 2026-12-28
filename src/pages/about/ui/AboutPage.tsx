import { Link } from "react-router-dom";

import { routePaths, site } from "@/shared/config";
import { Button, PageTitle, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

import { HeroStage } from "./HeroStage";
import { OwnedStrip } from "./OwnedStrip";
import { PlanCards } from "./PlanCards";
import { WorksShowcase } from "./WorksShowcase";

/** 작업 소개: 커미션 페이지 아이콘과 같은 그림. 다섯 가지를 같은 모양으로 가로 배치 (원래 홈처럼 사각 아이콘 칸). 가격은 안내 페이지 */
const crafts = [
  {
    title: "블렌더 성형",
    body: "원하는 인상에 맞춰 섬세하게 다듬어요",
    paths: [
      "M12 3c4.1 0 7 3.2 7 7.8 0 5.2-3.6 10.2-7 10.2s-7-5-7-10.2C5 6.2 7.9 3 12 3z",
      "M9 11h.01M15 11h.01M9.5 15c1.4 1 3.6 1 5 0",
    ],
  },
  {
    title: "ARKit 52 페이셜",
    body: "52가지 표정을 하나하나 만들어요",
    paths: [
      "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0",
      "M8 14.5c1 1.4 2.4 2 4 2s3-.6 4-2M9 9.5h.01M15 9.5h.01",
    ],
  },
  {
    title: "물리 세팅",
    body: "자연스러운 흔들림으로\n완성해요",
    paths: [
      "M5 4c3 2 3 6 0 8s-3 6 0 8M12 4c3 2 3 6 0 8s-3 6 0 8M19 4c3 2 3 6 0 8s-3 6 0 8",
    ],
  },
  {
    title: "단계별 수정 3회",
    body: "성형 · 페이셜마다 컨펌하며 진행해요",
    paths: ["M4 6h16M4 12h10M4 18h7", "M15 17l2 2 4-4"],
  },
  {
    title: "프로그램 작동 확인",
    body: "선택하신 프로그램에서 표정과 물리 효과를 확인해요",
    paths: [
      "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
      "M8 21h8m-4-4v4m-3-11 2 2 4-4",
    ],
  },
];

/** 플랫폼으로 문의. 주소가 null인 곳은 빠져요 */
const markets = [
  ["아트머그", site.links.artmug],
  ["크레페", site.links.crepe],
  ["포스타입", site.links.postype],
].filter((m): m is [string, string] => !!m[1]);

export function AboutPage() {
  return (
    <>
      <PageTitle />
      {/* 첫 화면 */}
      <section className="mx-auto flex max-w-6xl flex-col gap-6 overflow-x-clip px-5 pt-10 md:h-[36rem] md:flex-row md:justify-between md:pt-6">
        <div className="md:self-center md:pt-16">
          {/* 접수 상태: site.commission.open으로 켜고 끔 */}
          <p className="mb-5 flex items-center gap-2 text-[13px] font-bold">
            <span aria-hidden className="relative flex size-2">
              {site.commission.open && (
                <span className="status-ping absolute inline-flex size-full rounded-full bg-emerald-400" />
              )}
              <span
                className={
                  site.commission.open
                    ? "relative inline-flex size-2 rounded-full bg-emerald-500"
                    : "bg-muted-foreground relative inline-flex size-2 rounded-full"
                }
              />
            </span>
            <span className="pill-text">
              {site.commission.open ? site.commission.openLabel : site.commission.closedLabel}
            </span>
          </p>
          <h1 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.3] font-bold tracking-[-0.03em]">
            {site.tagline}
          </h1>
          <p className="text-muted-foreground mt-6 max-w-[34rem] text-[17px] leading-relaxed">
            {site.intro}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {/* <Button size="lg" className="rounded-full px-6" asChild>
              <Link to={routePaths.contact}>
                <span className="pill-text">견적 내기</span>
              </Link>
            </Button> */}
            <Button size="lg" className="rounded-full px-6" asChild>
              <Link to={routePaths.works}>
                <span className="pill-text">
                  포트폴리오 보기
                </span>
              </Link>
            </Button>
          </div>

          {/* 지원 프로그램 · 답변 시간: 박스 없이 버튼 아래 짧은 두 줄 */}
          <dl className="text-muted-foreground mt-8 grid max-w-[34rem] grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt>지원 프로그램</dt>
            <dd className="text-foreground m-0 font-medium">
              {site.programs.join(" · ")}
            </dd>
            <dt>문의</dt>
            <dd className="text-foreground m-0 break-keep text-balance">{site.replyHours}</dd>
          </dl>
        </div>

        {/* 작품이 돌아가며 크게 나옴. 모바일은 글 아래, 밑선에 붙음 */}
        <div className="relative isolate -mx-3 flex justify-center md:mx-0 md:min-h-0 md:items-end md:justify-end">
          {/* 작품 뒤에 번지는 하늘빛 (경계 없음) */}
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 -z-10 aspect-square w-[105%] -translate-x-1/2 rounded-full md:w-[min(100%,34rem)]"
            style={{ background: "var(--hero-circle)" }}
          />
          <HeroStage />
        </div>
      </section>

      {/* 작업 소개 */}
      <section className="bg-card border-y" aria-labelledby="crafts-title">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="crafts-title"
              className="text-2xl font-bold sm:text-3xl tracking-[-0.02em]"
            >
              이런 작업을 해요
            </h2>
            <Link
              to={routePaths.guide}
              className="text-point text-sm font-semibold underline-offset-4 hover:underline"
            >
              진행 과정과 정책 보기 →
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-5 gap-1.5 sm:mt-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-5 lg:gap-6">
            {crafts.map((c) => (
              <li
                key={c.title}
                className="flex flex-col items-center gap-2 text-center sm:items-start sm:gap-3 sm:text-left"
              >
                <span
                  aria-hidden
                  className="grid size-12 place-items-center rounded-2xl p-[2px] sm:size-14"
                  style={{ background: "var(--hair)" }}
                >
                  <span className="bg-card grid size-full place-items-center rounded-[calc(var(--radius-2xl)-2px)]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-point size-6"
                    >
                      {c.paths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </svg>
                  </span>
                </span>
                <h3 className="text-[12px] leading-snug font-bold sm:mt-1 sm:text-lg sm:tracking-[-0.01em]">
                  {c.title}
                </h3>
                {/* 모바일은 칸이 좁아 설명 없이 아이콘과 제목만 */}
                <p className="text-muted-foreground hidden leading-relaxed whitespace-pre-line sm:block">
                  {c.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 최근 작업: 개인작 + 움직이는 옵션 예시 */}
      <WorksShowcase />

      {/* 맡길 수 있는 구성: 가격 카드 3개 */}
      <PlanCards />

      {/* 보유 상품: 썸네일이 흐르는 띠 */}
      <OwnedStrip />

      {/* 문의 안내: 프로필 + 연락 방법 + 견적 버튼 (X·디코는 푸터에 있어서 뺌) */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <div className="bg-card flex flex-col items-start gap-6 rounded-3xl border p-8 sm:flex-row sm:items-center sm:p-10">
            {/* 동그라미 외곽선: 민트 원 2px(다크는 밝은 원) + 안쪽 배경색 띠 2px (커미션 페이지와 같게) */}
            <span
              aria-hidden
              className="profile-ring size-21 shrink-0 rounded-full p-1"
            >
              <img
                src={site.profileImage}
                alt=""
                className="ring-card size-full rounded-full object-cover ring-2"
              />
            </span>
            <div className="flex-1">
              <h2 className="text-2xl font-bold tracking-[-0.02em]">
                작업 문의
              </h2>
              <p className="text-muted-foreground mt-2">
                견적을 복사해 디스코드 채팅으로 보내 주세요.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="rounded-full px-6" asChild>
                <Link to={routePaths.contact}>
                  <span className="pill-text">디스코드 견적 문의</span>
                </Link>
              </Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="lg" variant="outline" className="rounded-full px-6">
                    <span className="pill-text">플랫폼으로 문의</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-44 gap-0">
                  {markets.map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:bg-muted focus-visible:ring-ring rounded-md px-3 py-2.5 font-medium outline-none focus-visible:ring-2"
                    >
                      {name}
                    </a>
                  ))}
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

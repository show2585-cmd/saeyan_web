import { Link } from "react-router-dom";

import { routePaths, site } from "@/shared/config";
import { Button, LoopVideo, PageTitle, TiltFrame } from "@/shared/ui";

import { PlanCards } from "./PlanCards";

/** 작업 소개: 커미션 페이지 아이콘과 같은 그림. 다섯 가지를 같은 모양으로 가로 배치 (원래 홈처럼 사각 아이콘 칸). 가격은 안내 페이지 */
const crafts = [
  {
    title: "블렌더 성형",
    body: "원하는 인상에 맞춰 섬세하게 다듬어요",
    paths: [
      "M12 3c-4 0-7 3.2-7 8 0 4 2.8 7.5 7 10 4.2-2.5 7-6 7-10 0-4.8-3-8-7-8z",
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

export function AboutPage() {
  return (
    <>
      <PageTitle />
      {/* 첫 화면 */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-14 md:grid-cols-[1.15fr_1fr] md:gap-16 md:pt-12 md:pb-20">
        <div className="order-2 md:order-1">
          <h1 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.3] font-bold tracking-[-0.03em]">
            {site.tagline}
          </h1>
          <p className="text-muted-foreground mt-6 max-w-[34rem] text-[17px] leading-relaxed">
            {site.intro}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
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
            <dt>문의 답변</dt>
            <dd className="text-foreground m-0">{site.replyHours}</dd>
          </dl>
        </div>

        <div className="order-1 flex justify-center md:order-2 md:justify-end">
          {/* 기울어지는 액자 안에서 페이셜 영상이 반복 재생됨. */}
          <TiltFrame max={8} className="w-[min(78vw,360px)]">
            <figure className="m-0">
              <div
                className="frame-reveal rounded-[28px] p-[5px] shadow-[0_24px_48px_-12px_rgb(44_55_96/0.35)] dark:shadow-[0_24px_48px_-12px_rgb(0_0_0/0.7)]"
                style={{ background: "var(--hair)" }}
              >
                <LoopVideo
                  src={site.heroVideo}
                  poster={site.heroImage}
                  className="aspect-[4/5] w-full rounded-[23px] bg-black object-cover"
                />
              </div>
              <figcaption className="sr-only">
                마누카 A 페이셜 시연 영상
              </figcaption>
            </figure>
          </TiltFrame>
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

      {/* 맡길 수 있는 구성: 가격 카드 3개 */}
      <PlanCards />

      {/* 문의 안내: 프로필 + 연락 방법 + 견적 버튼 (X·디코는 푸터에 있어서 뺌) */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <div className="flex flex-col items-start gap-6 rounded-3xl border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
            {/* 동그라미 외곽선: 민트 원 2px(다크는 밝은 원) + 안쪽 배경색 띠 2px (커미션 페이지와 같게) */}
            <span
              aria-hidden
              className="profile-ring size-21 shrink-0 rounded-full p-1"
            >
              <img
                src={site.profileImage}
                alt=""
                className="size-full rounded-full object-cover ring-2 ring-card"
              />
            </span>
            <div className="flex-1">
              <h2 className="text-2xl font-bold tracking-[-0.02em]">
                작업 문의
              </h2>
              <p className="text-muted-foreground mt-2">
                견적을 복사해 디스코드나 X DM으로 보내 주세요.
              </p>
            </div>
            <Button size="lg" className="rounded-full px-6" asChild>
              <Link to={routePaths.contact}>
                <span className="pill-text">
                  견적 내고 문의하기
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

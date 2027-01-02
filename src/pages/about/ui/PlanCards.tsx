import { useState } from "react";
import { Link } from "react-router-dom";

import { works, type Work } from "@/entities/work";
import { WorkViewer } from "@/features/view-work";
import { routePaths } from "@/shared/config";
import { cn } from "@/shared/lib";

/** 개인작 카드를 누르면 열 작품: 판매 중인 개인작이 먼저 */
const personalWork =
  works.find((w) => w.kind === "personal" && w.status === "available") ??
  works.find((w) => w.kind === "personal") ??
  null;

const rowClass =
  "group focus-visible:ring-ring grid w-full grid-cols-[3.25rem_1fr_auto] items-center rounded-md px-1 py-5 text-left outline-none focus-visible:ring-2 sm:grid-cols-[6.25rem_1fr_auto] sm:px-4 sm:py-6";

function RowBody({ no, title, tag, body, first }: { no: string; title: string; tag?: React.ReactNode; body: string; first?: boolean }) {
  const accent = first ? "text-[#2f93c4] dark:text-[#96d6e2]" : "";
  return (
    <>
      <span className={cn("font-heading text-2xl font-bold tabular-nums sm:text-4xl", accent)}>{no}</span>
      <span>
        <span className="flex items-center gap-2">
          <b className="text-lg">{title}</b>
          {tag}
        </span>
        <span className="text-muted-foreground mt-1.5 block text-sm leading-relaxed">{body}</span>
      </span>
      <span aria-hidden className={cn("pl-4 text-xl font-bold transition-transform motion-safe:group-hover:translate-x-1", accent)}>→</span>
    </>
  );
}

/** 홈 구성 안내: 데뷔세트(추천) · 개인작 · 단독 작업과 추가 옵션 */
export function PlanCards() {
  const [opened, setOpened] = useState<Work | null>(null);
  const sold = personalWork?.status === "sold";

  return (
    <section aria-labelledby="plans-title" className="mx-auto max-w-6xl px-5 py-14 md:py-20">
      <div className="flex items-end justify-between gap-4">
        <h2 id="plans-title" className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
          이렇게 맡길 수 있어요
        </h2>
        <Link to={routePaths.guide} className="text-point shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
          안내 보기 →
        </Link>
      </div>

      <ul className="mt-6 divide-y border-y">
        <li>
          <Link to={`${routePaths.guide}#plan-debut`} className={rowClass}>
            <RowBody
              first
              no="01"
              title="데뷔세트"
              tag={<span className="text-xs font-extrabold text-[#2f93c4] dark:text-[#96d6e2]">추천</span>}
              body="성형부터 페이셜, 헤어·의상까지 기본 구성"
            />
          </Link>
        </li>
        <li>
          <button type="button" onClick={() => setOpened(personalWork)} disabled={!personalWork} className={rowClass}>
            <RowBody
              no="02"
              title="개인작"
              tag={sold ? <span className="text-muted-foreground text-xs font-bold">판매 완료</span> : undefined}
              body="완성된 1인 한정 아바타, 더 빠르게"
            />
          </button>
        </li>
        <li>
          <Link to={`${routePaths.guide}#plan-single`} className={rowClass}>
            <RowBody no="03" title="단독 작업 · 추가 옵션" body="필요한 작업만 골라 맡기는 구성" />
          </Link>
        </li>
      </ul>

      <WorkViewer work={opened} onClose={() => setOpened(null)} />
    </section>
  );
}

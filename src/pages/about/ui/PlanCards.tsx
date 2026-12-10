import { useState } from "react";
import { Link } from "react-router-dom";

import { optionGroups, sets, singleTypes, won } from "@/entities/commission";
import { works, type Work } from "@/entities/work";
import { WorkViewer } from "@/features/view-work";
import { routePaths } from "@/shared/config";
import { cn } from "@/shared/lib";

/** 단독 작업 · 추가 옵션 카드의 시작 가격 (VRC 추가는 VRC 변환 뒤에만 붙어서 뺌) */
const singleFrom = Math.min(
  ...singleTypes.map((s) => s.price),
  ...optionGroups
    .filter((g) => g.title !== "VRC 추가")
    .flatMap((g) => g.rows.map((r) => r.price)),
);
const setFrom = (kind: keyof typeof sets) =>
  Math.min(...sets[kind].list.map((p) => p.price));

/** 개인작 카드를 누르면 열 작품: 판매 중인 개인작이 먼저 */
const personalWork =
  works.find((w) => w.kind === "personal" && w.status !== "sold") ??
  works.find((w) => w.kind === "personal") ??
  null;

function Arrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

const cardClass = (featured?: boolean) =>
  cn(
    "group flex h-full flex-col rounded-3xl border p-6 text-left outline-none transition-[translate,box-shadow] duration-200 ease-out",
    "focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2",
    "motion-safe:hover:-translate-y-1",
    featured
      ? "bg-accent border-lav border-2 shadow-[0_16px_32px_-12px_rgb(110_190_214/0.45)] dark:shadow-[0_12px_32px_-8px_rgb(111_191_208/0.25)]"
      : "bg-card hover:shadow-[0_12px_28px_-16px_rgb(44_55_96/0.25)]",
  );

function CardBody({
  title,
  tag,
  body,
  price,
}: {
  title: string;
  tag?: React.ReactNode;
  body: string;
  price: string;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold tracking-[-0.01em]">{title}</h3>
        {tag}
      </div>
      <p className="text-muted-foreground mt-2 flex-1 text-[15px] leading-relaxed">
        {body}
      </p>
      <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
        <b className="font-heading text-2xl font-bold tabular-nums">{price}</b>
        <Arrow />
      </div>
    </>
  );
}

/** 홈 구성 안내: 데뷔세트(추천) · 단독 작업과 추가 옵션 · 개인작 */
export function PlanCards() {
  const [opened, setOpened] = useState<Work | null>(null);
  const sold = personalWork?.status === "sold";

  return (
    <section
      aria-labelledby="plans-title"
      className="mx-auto max-w-6xl px-5 py-14 md:py-20"
    >
      {/* 위 '이런 작업을 해요'와 같은 제목 줄: 말하듯 쓴 제목 + 오른쪽 위 링크 */}
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="plans-title"
          className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl"
        >
          이렇게 맡길 수 있어요
        </h2>
        <Link
          to={`${routePaths.guide}#price-title`}
          className="text-point text-sm font-semibold underline-offset-4 hover:underline"
        >
          구성과 가격 자세히 →
        </Link>
      </div>

      <ul className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-3">
        <li>
          <Link
            to={`${routePaths.guide}#plan-debut`}
            className={cardClass(true)}
          >
            <CardBody
              title="데뷔세트"
              tag={
                <span className="bg-primary text-primary-foreground inline-flex h-5 items-center rounded-full px-2.5 text-xs font-semibold">
                  <span className="pill-text">추천</span>
                </span>
              }
              body="성형부터 페이셜, 헤어·의상까지 기본 구성"
              price={`${won(setFrom("debut"))}~`}
            />
          </Link>
        </li>
        <li>
          <Link
            to={`${routePaths.guide}#plan-single`}
            className={cardClass()}
          >
            <CardBody
              title="단독 작업 · 추가 옵션"
              body="필요한 작업만 골라 맡기는 구성"
              price={`${won(singleFrom)}~`}
            />
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => setOpened(personalWork)}
            disabled={!personalWork}
            className={cn(cardClass(), "w-full")}
          >
            <CardBody
              title="개인작"
              tag={
                sold ? (
                  <span className="bg-muted text-muted-foreground inline-flex h-5 items-center rounded-full px-2.5 text-xs font-semibold">
                    <span className="pill-text">판매 완료</span>
                  </span>
                ) : undefined
              }
              body="완성된 1인 한정 아바타, 더 빠르게"
              price={`${won(setFrom("personal"))}~`}
            />
          </button>
        </li>
      </ul>

      <WorkViewer work={opened} onClose={() => setOpened(null)} />
    </section>
  );
}

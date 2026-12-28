import { useEffect, useRef, useState } from "react";

import { works, workKindLabel } from "@/entities/work";
import { cn, useReducedMotion } from "@/shared/lib";

/** 메인에 돌아가며 나오는 사진: works.ts의 heroStills를 작품끼리 번갈아 */
const stillWorks = works.filter((w) => w.heroStills?.length);
const slides = Array.from({ length: Math.max(0, ...stillWorks.map((w) => w.heroStills!.length)) }).flatMap(
  (_, n) => stillWorks.flatMap((w) => (w.heroStills![n] ? [{ work: w, src: w.heroStills![n] }] : [])),
);
/** 사진 한 장을 보여 주는 시간 */
const SHOW_MS = 2200;
/** 모든 사진을 같이 키우는 배율. 작품마다 다른 머리 크기는 heroScale로 맞춤 */
const ZOOM = 1.18;

/** 첫 화면에 크게 서는 메인 사진. 틀 없이 몸 아래를 구역 밑선에 붙임 */
export function HeroStage() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || reduced || slides.length < 2) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      SHOW_MS,
    );
    return () => clearInterval(timer);
  }, [visible, reduced]);

  const current = slides[index];
  if (!current) return null;

  return (
    <figure ref={ref} className="m-0 aspect-[1200/1028] w-full self-end md:aspect-[10/11] md:h-full md:w-auto lg:h-[122%]">
      {/* 아래로 내린 사진은 밑선에서 자르고, 위 · 옆은 자르지 않음 */}
      <div className="relative size-full [clip-path:inset(-20%_-20%_0_-20%)]">
        {slides.map(({ work, src }, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className={cn(
              "absolute inset-0 size-full origin-bottom object-contain object-bottom transition-opacity duration-300",
              i === index ? "opacity-100" : "opacity-0",
            )}
            style={{
              translate: `${work.heroShift ?? 0}% ${work.heroDrop ?? 0}%`,
              scale: (work.heroScale ?? 1) * ZOOM,
            }}
          />
        ))}
      </div>
      <figcaption className="sr-only">
        {workKindLabel[current.work.kind]} {current.work.title}
      </figcaption>
    </figure>
  );
}

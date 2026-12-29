import { useEffect, useRef, useState } from "react";

import { works, workKindLabel } from "@/entities/work";
import { cn, useReducedMotion } from "@/shared/lib";

/** 메인에 돌아가며 나오는 사진: works.ts의 heroStills를 작품끼리 번갈아 */
const stillWorks = works.filter((w) => w.heroStills?.length);
const slides = stillWorks.flatMap((w) => w.heroStills!.map((src) => ({ work: w, src })));
/** 동그라미 버튼에 넣는 얼굴 사진 (works의 id와 이름이 같은 hero 사진) */
const face = (src: string) => src.replace(/^\/(.+-a)-.*$/, "/hero-$1.webp");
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
  /** 동그라미를 누르면 그 아바타 첫 사진부터 */
  const pick = (id: string) => setIndex(slides.findIndex((s) => s.work.id === id));

  return (
    <>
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
      <div className="absolute right-0 bottom-5 flex flex-col gap-2.5 md:static md:self-center">
        {stillWorks.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-label={`${w.title} 보기`}
            aria-pressed={w.id === current.work.id}
            onClick={() => pick(w.id)}
            className="size-[42px] rounded-full bg-white bg-[length:200%] bg-[position:50%_62%] bg-no-repeat aria-pressed:ring-2 aria-pressed:ring-[#a8ddeb] md:size-[52px]"
            style={{ backgroundImage: `url(${face(w.heroStills![0])})` }}
          />
        ))}
      </div>
    </>
  );
}

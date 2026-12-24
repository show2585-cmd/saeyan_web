import { useEffect, useRef, useState } from "react";

import { works, workKindLabel } from "@/entities/work";
import { cn, useReducedMotion } from "@/shared/lib";
import { AlphaVideo } from "@/shared/ui";

/** 메인에 돌아가며 나오는 작품: works.ts에 hero 영상이 있는 개인작 · 의뢰작 */
const items = works.filter((w) => w.hero);
/** 한 작품을 보여 주는 시간. hero 영상 길이(5.5초)와 같게 */
const SHOW_MS = 5500;

/** 첫 화면에 크게 서는 메인 영상. 틀 없이 몸 아래를 구역 밑선에 붙임 */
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
    if (!visible || reduced || items.length < 2) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      SHOW_MS,
    );
    return () => clearInterval(timer);
  }, [visible, reduced]);

  const current = items[index];
  if (!current) return null;

  return (
    <figure ref={ref} className="m-0 aspect-[10/11] w-full self-end md:h-full md:w-auto lg:h-[122%]">
      <div className="relative size-full">
        {items.map((w, i) => {
          const poster = w.hero!.replace(/\.mp4$/, ".webp");
          const on = i === index;
          return (
            <div
              key={w.id}
              className={cn(
                "absolute inset-0 transition-opacity duration-300",
                on ? "opacity-100 delay-150" : "opacity-0",
              )}
              style={w.heroShift ? { translate: `${w.heroShift}% 0` } : undefined}
            >
              {reduced ? (
                <img src={poster} alt="" className="size-full object-contain object-bottom" />
              ) : (
                <AlphaVideo
                  src={w.hero!}
                  poster={poster}
                  play={visible && on ? "auto" : "off"}
                  className="size-full object-contain object-bottom"
                />
              )}
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">
        {workKindLabel[current.kind]} {current.title} 페이셜 영상
      </figcaption>
    </figure>
  );
}

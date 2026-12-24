import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import {
  clearOwnedLines,
  OwnedBrowser,
  PickedList,
  pickedIdsIn,
  setBoothPicks,
  splitLinks,
  toggleLinkLine,
} from "@/entities/booth-item";
import {
  reviewGifts,
  sets,
  singleTypes,
  TermHint,
  won,
  type GlossaryTerm,
} from "@/entities/commission";
import { cn, copyText, useCountUp } from "@/shared/lib";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DmButtons,
  Input,
  Label,
  Textarea,
} from "@/shared/ui";

import {
  inquiryText,
  kinds,
  hasBodySwap,
  missingFields,
  programs,
  reviewEligible,
  showsLook,
  steps,
  totalHint,
  uses,
  type InquiryForm,
} from "../model/form";
import { useInquiryForm } from "../model/useInquiryForm";
import { Chip, ChipGroup } from "./Chip";
import { OptionPicker } from "./OptionPicker";
import { StepProgress } from "./StepProgress";

interface InquiryComposerProps {
  /** 옵션 옆 '예시 보기'를 눌렀을 때 (작업물 id) */
  onShowExample?: (workId: string) => void;
}

/** 고른 작업 종류에 맞는 용어 설명 */
const TERM_BY_KIND = {
  debut: "데뷔세트",
  personal: "개인작",
  single: "단독 작업",
} as const;

type CopyResult = { ok: boolean; text: string } | null;

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function InquiryComposer({ onShowExample }: InquiryComposerProps) {
  const id = useId();
  const { form, counts, setField, changeCount, result } = useInquiryForm();
  // 보유 상품 페이지의 '문의하러 가기'로 오면 (?from=owned) 상품 링크가 있는 4단계부터
  const [step, setStep] = useState(() =>
    new URLSearchParams(window.location.search).get("from") === "owned" ? 3 : 0,
  );
  const [ownedOpen, setOwnedOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const ownedScrollRef = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState<"fwd" | "back" | null>(null);
  const [copyResult, setCopyResult] = useState<CopyResult>(null);
  const [pendingFocus, setPendingFocus] = useState<{
    id: string;
    moveFocus: boolean;
  } | null>(null);
  const progressRef = useRef<HTMLOListElement>(null);
  const stepRef = useRef<HTMLElement>(null);
  const manualRef = useRef<HTMLTextAreaElement>(null);
  const total = useCountUp(result.total);
  const last = steps.length - 1;
  const fid = (name: string) => `${id}-${name}`;

  // 단계 이동 뒤 포커스: 단계 영역 또는 비어 있는 칸
  useEffect(() => {
    if (!pendingFocus) return;
    const el = document.getElementById(pendingFocus.id);
    if (el) {
      if (pendingFocus.moveFocus)
        progressRef.current?.scrollIntoView({
          block: "nearest",
          behavior: reduceMotion() ? "auto" : "smooth",
        });
      else
        el.scrollIntoView({
          block: "center",
          behavior: reduceMotion() ? "auto" : "smooth",
        });
      el.focus({ preventScroll: true });
    }
    setPendingFocus(null);
  }, [pendingFocus]);

  const go = (n: number, focusTarget?: string) => {
    n = Math.max(0, Math.min(last, n));
    if (n !== step) {
      setDir(n > step ? "fwd" : "back");
      setStep(n);
    }
    setPendingFocus(
      focusTarget
        ? { id: focusTarget, moveFocus: false }
        : { id: fid(`step-${n}`), moveFocus: true },
    );
  };

  const set = <K extends keyof InquiryForm>(key: K, value: InquiryForm[K]) =>
    setField(key, value);

  // 링크 칸에 든 보유 상품 = 하트. 보유 상품 페이지의 담은 상품도 같이 맞춤
  const pickedIds = pickedIdsIn(form.links);
  const linkSplit = splitLinks(form.links);
  useEffect(() => {
    setBoothPicks(pickedIdsIn(form.links));
  }, [form.links]);

  // 한 줄 입력칸에서 Enter는 다음 단계로
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    const t = e.target as HTMLElement;
    if (
      e.key === "Enter" &&
      t instanceof HTMLInputElement &&
      t.type === "text"
    ) {
      e.preventDefault();
      go(step + 1);
    }
  };

  const message = inquiryText(form, counts);
  const missing = missingFields(form, counts);
  const showReview = reviewEligible(form, counts);

  const onCopy = async () => {
    const ok = await copyText(message);
    setCopyResult({ ok, text: message });
  };

  useEffect(() => {
    if (copyResult && !copyResult.ok) {
      manualRef.current?.focus();
      manualRef.current?.select();
    }
  }, [copyResult]);

  const stepSection = (n: number, children: React.ReactNode) =>
    step === n ? (
      <section
        ref={stepRef}
        id={fid(`step-${n}`)}
        tabIndex={-1}
        aria-label={`${n + 1}단계: ${steps[n]}`}
        className={cn(
          "flex flex-col gap-7 outline-none",
          dir === "fwd" && "animate-step-in-fwd",
          dir === "back" && "animate-step-in-back",
        )}
      >
        {children}
      </section>
    ) : null;

  return (
    <div className="flex flex-col gap-8">
      <StepProgress ref={progressRef} current={step} onGo={(n) => go(n)} />

      <form
        onSubmit={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
        className="min-h-80"
      >
        {stepSection(
          0,
          <>
            <Field
              label="영문 활동명"
              hint="파일 이름에 사용돼요"
              htmlFor={fid("name")}
            >
              <Input
                id={fid("name")}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="예: Saeyan"
                autoComplete="off"
              />
            </Field>

            <Field label="원하시는 작업" term={TERM_BY_KIND[form.kind]}>
              <ChipGroup label="원하시는 작업">
                {kinds.map((k) => (
                  <Chip
                    key={k.value}
                    name={fid("kind")}
                    checked={form.kind === k.value}
                    onSelect={() => set("kind", k.value)}
                  >
                    {k.label}
                  </Chip>
                ))}
              </ChipGroup>

              {(form.kind === "debut" || form.kind === "personal") && (
                <SubField label="프로그램" term="프로그램">
                  <ChipGroup label="프로그램">
                    {sets[form.kind].list.map((p, i) => (
                      <Chip
                        key={p.name}
                        name={fid("platform")}
                        checked={form.platform === i}
                        onSelect={() => set("platform", i)}
                      >
                        {p.name}
                      </Chip>
                    ))}
                  </ChipGroup>
                </SubField>
              )}

              {form.kind === "personal" && (
                <SubField label="작품 이름" htmlFor={fid("work")}>
                  <Input
                    id={fid("work")}
                    value={form.work}
                    onChange={(e) => set("work", e.target.value)}
                    placeholder="예: SY-01"
                    autoComplete="off"
                  />
                </SubField>
              )}

              {form.kind === "single" && (
                <SubField
                  label="작업 종류 (선택)"
                  hint="여러 개 고를 수 있어요. 뚜따 · 옵션만 맡기실 땐 비워 두세요"
                >
                  <ChipGroup label="작업 종류" multiple>
                    {singleTypes.map((s, i) => (
                      <Chip
                        key={s.label}
                        multiple
                        id={i === 0 ? fid("single") : undefined}
                        name={fid("single")}
                        checked={form.singles.includes(i)}
                        onSelect={() =>
                          set(
                            "singles",
                            form.singles.includes(i)
                              ? form.singles.filter((x) => x !== i)
                              : [...form.singles, i].sort((a, b) => a - b),
                          )
                        }
                      >
                        {s.label}
                      </Chip>
                    ))}
                  </ChipGroup>
                  {hasBodySwap(form) && (
                    <SubField label="사용 프로그램" term="프로그램">
                      <ChipGroup label="사용 프로그램">
                        {programs.map((p) => (
                          <Chip
                            key={p}
                            name={fid("bodyprog")}
                            checked={form.bodyprog === p}
                            onSelect={() => set("bodyprog", p)}
                          >
                            {p}
                          </Chip>
                        ))}
                      </ChipGroup>
                    </SubField>
                  )}
                </SubField>
              )}
            </Field>
          </>,
        )}

        {stepSection(
          1,
          <Field
            label="추가 옵션"
            hint="필요한 만큼 개수를 골라 주세요. ? 를 누르면 설명이 나와요"
          >
            <OptionPicker
              form={form}
              counts={counts}
              onChange={changeCount}
              onToggleBundle={(name) =>
                set(
                  "bundleOn",
                  form.bundleOn.includes(name)
                    ? form.bundleOn.filter((n) => n !== name)
                    : [...form.bundleOn, name],
                )
              }
              onShowExample={onShowExample}
            />
          </Field>,
        )}

        {stepSection(
          2,
          <>
            <Field label="사용 용도">
              <ChipGroup label="사용 용도">
                {uses.map((u) => (
                  <Chip
                    key={u}
                    name={fid("use")}
                    checked={form.use === u}
                    onSelect={() => set("use", u)}
                  >
                    {u}
                  </Chip>
                ))}
              </ChipGroup>
            </Field>
            <div
              className={
                showReview ? "grid gap-7 sm:grid-cols-2" : "grid gap-7"
              }
            >
              <Field
                label="희망 완료일"
                hint="작업 기간보다 여유 있게 적어 주세요. 데뷔세트는 2주 이상 권장해요."
                htmlFor={fid("date")}
              >
                <Input
                  id={fid("date")}
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                  placeholder="예: 12월 중순"
                  autoComplete="off"
                />
              </Field>
              {showReview && (
                <Field label="후기 이벤트 참여" term="후기 이벤트">
                  <ChipGroup label="후기 이벤트 참여">
                    {(["네", "아니요"] as const).map((v) => (
                      <Chip
                        key={v}
                        name={fid("review")}
                        checked={form.review === v}
                        onSelect={() => set("review", v)}
                      >
                        {v}
                      </Chip>
                    ))}
                  </ChipGroup>
                </Field>
              )}
            </div>
            {showReview && form.review === "네" && (
              <Field
                label="후기 선물 선택"
                hint="하나를 골라 주세요. 아직 정하지 않았다면 미정으로 두셔도 돼요."
              >
                <ChipGroup label="후기 선물">
                  {reviewGifts.map((g) => (
                    <Chip
                      key={g}
                      name={fid("gift")}
                      checked={form.gift === g}
                      onSelect={() => set("gift", g)}
                    >
                      {g.endsWith("뚜따") ? `${g} (상품 구매 비용 별도)` : g}
                    </Chip>
                  ))}
                </ChipGroup>
              </Field>
            )}
          </>,
        )}

        {stepSection(
          3,
          <>
            <Field
              label="상품 링크"
              hint="베이스 아바타 · 헤어 · 의상 링크를 한 줄에 하나씩"
              htmlFor={fid("links")}
              term="BOOTH 선물하기"
            >
              <Textarea
                id={fid("links")}
                rows={3}
                value={form.links}
                onChange={(e) => set("links", e.target.value)}
                placeholder="BOOTH, EDEN 등 상품 페이지 링크"
              />
              {/* 새얀 보유인지 상품 번호로 자동 판단: 미보유만 BOOTH 선물하기가 필요 */}
              {linkSplit.owned.length + linkSplit.notOwned.length > 0 && (
                <p
                  className="text-muted-foreground -mt-1 text-sm"
                  aria-live="polite"
                >
                  새얀 보유{" "}
                  <b className="text-foreground">{linkSplit.owned.length}</b>개
                  · 미보유{" "}
                  <b className="text-foreground">{linkSplit.notOwned.length}</b>
                  개{linkSplit.notOwned.length > 0 && " (BOOTH 선물하기 필요)"}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <button
                  type="button"
                  onClick={() => setOwnedOpen(true)}
                  className="bg-card hover:bg-accent/60 inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors"
                >
                  <span className="pill-text">보유 상품에서 고르기</span>
                </button>
                <span className="text-muted-foreground text-sm">
                  새얀이 가진 상품은 하트로 바로 넣을 수 있어요.
                </span>
              </div>
            </Field>
            {showsLook(form.kind) && (
              <Field
                label="원하시는 느낌"
                hint="구체적일수록 좋아요"
                htmlFor={fid("look")}
              >
                <Textarea
                  id={fid("look")}
                  rows={4}
                  value={form.look}
                  onChange={(e) => set("look", e.target.value)}
                  placeholder="예) 눈은 크고 끝이 살짝 올라간 고양이상, 입은 작게"
                />
                <p className="text-muted-foreground text-sm">
                  참고 이미지는 복사한 양식을 붙여 넣은 뒤, 문의 메시지에 첨부해
                  주세요.
                </p>
              </Field>
            )}
            <Field label="기타 문의" htmlFor={fid("etc")}>
              <Textarea
                id={fid("etc")}
                rows={2}
                value={form.etc}
                onChange={(e) => set("etc", e.target.value)}
              />
            </Field>
          </>,
        )}

        {stepSection(
          4,
          <>
            <Field
              label="복사될 내용"
              hint="문의 메시지에 이대로 붙여 넣게 돼요"
            >
              {missing.length > 0 && (
                <div className="bg-accent/60 flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm">
                  <span className="text-muted-foreground">
                    아직 비어 있어요
                  </span>
                  {missing.map((m) => (
                    <button
                      key={m.field}
                      type="button"
                      onClick={() => go(m.step, fid(m.field))}
                      className="border-point text-point focus-visible:ring-ring inline-flex h-[26px] items-center rounded-full border px-3 font-medium outline-none focus-visible:ring-2"
                    >
                      <span className="pill-text">{m.label}</span>
                    </button>
                  ))}
                </div>
              )}
              <pre className="bg-card max-h-96 overflow-auto rounded-xl border p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap">
                {message}
              </pre>
            </Field>

            <Button type="button" size="lg" onClick={onCopy}>
              <span className="pill-text">작성한 양식 복사하기</span>
            </Button>

            {copyResult && (
              <div
                className={cn(
                  "flex flex-col gap-4 rounded-xl border p-4",
                  copyResult.ok ? "bg-accent/50" : "border-destructive/40",
                )}
              >
                <p
                  role="status"
                  className={cn(
                    "text-sm font-medium",
                    !copyResult.ok && "text-destructive",
                  )}
                >
                  {copyResult.ok
                    ? "복사했어요. 아래 버튼으로 디스코드를 열어 채팅에 붙여 넣어 주세요."
                    : "복사가 막혀 있어요. 아래 글을 직접 복사해 주세요."}
                </p>
                {!copyResult.ok && (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={fid("manual")}>
                      아래 글을 전체 선택해서 복사해 주세요 (칸을 누르면 전체가
                      선택돼요)
                    </Label>
                    <Textarea
                      ref={manualRef}
                      id={fid("manual")}
                      rows={12}
                      readOnly
                      value={copyResult.text}
                      onFocus={(e) => e.currentTarget.select()}
                      onClick={(e) => e.currentTarget.select()}
                    />
                  </div>
                )}
                <DmButtons />
              </div>
            )}
          </>,
        )}
      </form>

      <Dialog
        open={ownedOpen}
        onOpenChange={(o) => {
          setOwnedOpen(o);
          if (o) setCartOpen(false);
        }}
      >
        <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-5xl">
          <div className="border-b px-5 pt-6 pb-5 sm:px-7">
            <DialogTitle className="text-2xl font-normal">
              보유 상품
            </DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2 text-sm leading-relaxed">
              새얀이 가진 상품이에요. 하트를 누르면 상품 링크 칸에 들어가요.
            </DialogDescription>
          </div>
          <div
            ref={ownedScrollRef}
            className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 sm:px-7"
          >
            <OwnedBrowser
              picked={pickedIds}
              onToggle={(bid) => set("links", toggleLinkLine(form.links, bid))}
              scrollTop={() => ownedScrollRef.current?.scrollTo({ top: 0 })}
            />
          </div>
          {cartOpen && (
            <PickedList
              ids={pickedIds}
              onRemove={(bid) => set("links", toggleLinkLine(form.links, bid))}
              onClear={() => set("links", clearOwnedLines(form.links))}
              className="border-t px-5 pt-1 sm:px-7 [&_ul]:max-h-[min(36svh,300px)]"
            />
          )}
          <div className="flex items-center justify-between gap-3 border-t px-5 py-4 sm:px-7">
            <button
              type="button"
              aria-expanded={cartOpen}
              onClick={() => setCartOpen((o) => !o)}
              className="text-muted-foreground hover:bg-accent -ml-2 inline-flex items-center gap-1 rounded-lg p-2 text-sm"
            >
              담은 상품 <b className="text-foreground">{pickedIds.length}</b>개
              <ChevronDown
                aria-hidden
                className={cn(
                  "text-foreground ml-0.5 size-3.5 transition-transform",
                  cartOpen && "rotate-180",
                )}
                strokeWidth={2.6}
              />
            </button>
            <Button type="button" size="lg" onClick={() => setOwnedOpen(false)}>
              <span className="pill-text">완료</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 예상 금액 + 이전/다음 */}
      <div
        data-bottom-bar
        className="bg-background/90 sticky bottom-0 z-10 -mx-5 border-t px-5 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border"
      >
        {/* 휴대폰: 금액 줄 아래 버튼 줄을 항상 따로 (단계마다 같은 자리) · PC: 한 줄 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-col sm:mr-auto">
            <span className="text-muted-foreground text-xs">
              예상 금액 <span className="max-sm:hidden">· {totalHint()}</span>
            </span>
            <strong
              className="font-heading text-2xl tabular-nums"
              aria-live="polite"
              aria-atomic
            >
              {won(total)}
            </strong>
            <span className="text-muted-foreground text-xs sm:hidden">
              {totalHint()}
            </span>
          </div>
          <div className="flex gap-2 sm:gap-3">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => go(step - 1)}
              >
                <span className="pill-text">이전</span>
              </Button>
            )}
            {step < last && (
              <Button
                type="button"
                size="lg"
                className="max-sm:flex-1 sm:min-w-40"
                onClick={() => go(step + 1)}
              >
                <span className="pill-text">다음: {steps[step + 1]}</span>
              </Button>
            )}
            {/* PC 마지막 단계: 다음 버튼 자리를 비워 두어 이전 버튼이 단계마다 같은 자리 */}
            {step === last && (
              <span aria-hidden className="max-sm:hidden sm:w-40" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  htmlFor,
  term,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  /** 제목 옆 ? 설명 */
  term?: GlossaryTerm;
  children: React.ReactNode;
}) {
  const head = (
    <>
      <span className="font-semibold">{label}</span>
      {hint && (
        <span className="text-muted-foreground ml-2 text-sm font-normal">
          {hint}
        </span>
      )}
    </>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-1">
        {htmlFor ? (
          <Label
            htmlFor={htmlFor}
            className="block min-w-0 text-base leading-relaxed"
          >
            {head}
          </Label>
        ) : (
          <p className="min-w-0 leading-relaxed">{head}</p>
        )}
        <TermHint term={term} className="mt-0.5" />
      </div>
      {children}
    </div>
  );
}

function SubField({
  label,
  htmlFor,
  term,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  term?: GlossaryTerm;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-2 flex flex-col gap-2">
      <div className="flex items-center gap-1">
        {htmlFor ? (
          <Label htmlFor={htmlFor} className="text-muted-foreground text-sm">
            {label}
          </Label>
        ) : (
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
        )}
        <TermHint term={term} />
      </div>
      {hint && <p className="text-muted-foreground -mt-1 text-xs">{hint}</p>}
      {children}
    </div>
  );
}

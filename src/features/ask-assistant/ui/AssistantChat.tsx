import { ArrowRight, ArrowUp, ChevronDown, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { findExample } from '@/entities/work'
import { cn, track } from '@/shared/lib'

import { answer, popularQuestions, type Reply } from '../model/answer'

interface AssistantChatProps {
  /** 답에 붙은 '예시 보기'를 누르면 작업물 창 열기 */
  onShowExample: (id: string) => void
  /** 답의 페이지 버튼으로 이동할 때 (감싼 창 닫기 등) */
  onNavigate?: () => void
  /** 감싼 창 안에서 높이를 채우게 (대화 칸만 스크롤) */
  className?: string
}

type Turn = { role: 'user'; text: string } | ({ role: 'assistant' } & Reply)

const suggestions = [
  '데뷔세트에는 뭐가 들어가요?',
  '마누카 헤어 보유하고 있어요?',
  '작업 기간은 얼마나 걸려요?',
  '웃을 때 눈이 바뀌는 옵션이 있나요?',
]
const MAX_CHARS = 200

/** 사이트 안내 도우미: 질문 낱말로 사이트 안내 내용을 찾아 바로 답함 (AI · 서버 없음) */
export function AssistantChat({ onShowExample, onNavigate, className }: AssistantChatProps) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const logRef = useRef<HTMLDivElement>(null)

  // 새 글이 붙으면 대화 상자 맨 아래로
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [turns])

  const ask = (question: string) => {
    const q = question.trim().slice(0, MAX_CHARS)
    if (!q) return
    const reply = answer(q)
    // 질문 글은 보내지 않고 답을 찾았는지만
    track('assistant_ask', { found: reply.miss ? 'no' : 'yes' })
    setTurns((ts) => [...ts, { role: 'user', text: q }, { role: 'assistant', ...reply }])
    setInput('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div ref={logRef} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5">
        {turns.length === 0 ? (
          <div>
            <p className="text-muted-foreground flex items-start gap-2 text-sm leading-relaxed">
              <Sparkles aria-hidden className="text-point mt-0.5 size-4 shrink-0" />
              가격, 옵션, 진행 과정, 보유 상품처럼 사이트에 있는 내용을 물어보세요.
            </p>
            <Chips items={suggestions} onPick={ask} className="mt-4" />
          </div>
        ) : (
          turns.map((t, i) =>
            t.role === 'user' ? (
              <p
                key={i}
                className="bg-primary text-primary-foreground max-w-[85%] self-end rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap"
              >
                {t.text}
              </p>
            ) : (
              <Answer
                key={i}
                reply={t}
                last={i === turns.length - 1}
                asked={turns.flatMap((x) => (x.role === 'user' ? [x.text] : []))}
                onAsk={ask}
                onShowExample={onShowExample}
                onNavigate={onNavigate}
              />
            ),
          )
        )}
      </div>

      <form onSubmit={submit} className="flex items-end gap-2 border-t p-3">
        <label className="sr-only" htmlFor="assistant-input">
          질문
        </label>
        <textarea
          id="assistant-input"
          rows={1}
          value={input}
          maxLength={MAX_CHARS}
          placeholder="궁금한 점을 적어 주세요"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              ask(input)
            }
          }}
          className="placeholder:text-muted-foreground/75 max-h-32 min-h-11 flex-1 resize-none rounded-xl bg-transparent px-3 py-2.5 text-[15px] outline-none [field-sizing:content]"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="보내기"
          className="bg-primary text-primary-foreground grid size-11 shrink-0 place-items-center rounded-xl transition-opacity disabled:opacity-40"
        >
          <ArrowUp aria-hidden className="size-5" strokeWidth={2.4} />
        </button>
      </form>
      <p className="text-muted-foreground px-5 pb-3 text-[11.5px] leading-relaxed">
        사이트 안내 내용에서 찾아 답해요. 금액과 일정은 디스코드 상담 후 확정돼요.
      </p>
    </div>
  )
}

function Chips({ items, onPick, className }: { items: string[]; onPick: (q: string) => void; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {items.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onPick(s)}
          className="bg-accent hover:bg-accent/70 rounded-full px-3.5 py-2 text-left text-[13px] font-semibold transition-colors"
        >
          {s}
        </button>
      ))}
    </div>
  )
}

function Answer({
  reply,
  last,
  asked,
  onAsk,
  onShowExample,
  onNavigate,
}: {
  reply: Reply
  last: boolean
  /** 이미 물어본 질문 (자주 묻는 질문 목록에서 뺌) */
  asked: string[]
  onAsk: (q: string) => void
  onShowExample: (id: string) => void
  onNavigate?: () => void
}) {
  const work = reply.example ? findExample(reply.example) : undefined
  // 못 찾았을 때는 처음부터 펼쳐 둠
  const [faqOpen, setFaqOpen] = useState(!!reply.miss)
  const faq = popularQuestions.filter((q) => !asked.includes(q))
  const showFaq = last && faq.length > 0
  return (
    <div className="max-w-[92%] self-start">
      <p className="bg-accent rounded-2xl rounded-bl-md px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap">
        {reply.text}
      </p>
      {(work || reply.link || showFaq) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {work && (
            <button
              type="button"
              onClick={() => onShowExample(work.id)}
              className="hover:bg-accent rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors"
            >
              {work.title} 예시 보기
            </button>
          )}
          {reply.link && (
            <Link
              to={reply.link.to}
              onClick={onNavigate}
              className="hover:bg-accent inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors"
            >
              {reply.link.label}
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          )}
          {showFaq && (
            <button
              type="button"
              aria-expanded={faqOpen}
              onClick={() => setFaqOpen((o) => !o)}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors',
                faqOpen ? 'bg-foreground text-background border-foreground' : 'hover:bg-accent',
              )}
            >
              자주 묻는 질문
              <ChevronDown aria-hidden className={cn('size-3.5 transition-transform', faqOpen && 'rotate-180')} />
            </button>
          )}
        </div>
      )}
      {showFaq && faqOpen && (
        <ul className="bg-card mt-2 divide-y overflow-hidden rounded-xl border">
          {faq.map((q) => (
            <li key={q}>
              <button
                type="button"
                onClick={() => onAsk(q)}
                className="hover:bg-accent flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[13.5px] transition-colors"
              >
                {q}
                <ArrowRight aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* 함께 찾은 안내: 마지막 답에만 */}
      {last && reply.related?.length ? (
        <div className="mt-3">
          <p className="text-muted-foreground mb-1.5 text-xs">이것도 찾으셨나요?</p>
          <Chips items={reply.related} onPick={onAsk} />
        </div>
      ) : null}
    </div>
  )
}

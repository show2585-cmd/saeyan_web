import { useState } from 'react'
import { Link } from 'react-router-dom'

import { glossary } from '@/entities/commission'
import { works, type Work } from '@/entities/work'
import { InquiryComposer } from '@/features/compose-inquiry'
import { WorkViewer } from '@/features/view-work'
import { routePaths } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

const faqs: { q: string; a: string; owned?: boolean }[] = [
  {
    q: '페이셜이 영상과 똑같이 나오나요?',
    a: '표정은 사용하는 사람과 설정에 따라 조금 다르게 보일 수 있어요. 실제 모습은 개인작 영상을 참고해 주세요.',
  },
  {
    q: '수정은 몇 번까지 가능한가요?',
    a: '성형, 페이셜 단계별로 각 3회이며 기본 가격에 포함돼 있어요. 수정 1회는 한 번에 모아서 전달해 주신 요청을 뜻해요. 최종 파일을 전달한 뒤에도 새얀의 실수로 생긴 오류는 수정해 드려요. 횟수를 넘기는 수정은 수정 횟수 추가 옵션이, 컨셉을 바꿔 처음부터 다시 작업하는 경우에는 해당 단계의 단독 작업 가격이 적용돼요.',
  },
  {
    q: '헤어와 의상은 직접 구매해야 하나요?',
    a: '네, BOOTH 상품은 양측 구매가 원칙이라 직접 구매하셔야 하며, 구매 비용은 가격에 포함되지 않아요. 이에 따라 새얀이 보유하지 않은 상품은 BOOTH 선물하기로 보내 주셔야 해요. 외주 작업(제3자 위탁)을 허용하지 않는 상품은 작업이 어려워요. 방송 사용에 신청·허락이 필요한 상품은 직접 받아 주셔야 해요.',
    owned: true,
  },
  {
    q: '웹캠으로도 페이셜을 사용할 수 있나요?',
    a: '웹캠 트래킹(MediaPipe 등)으로도 가능하지만 페이셜 인식 품질이 떨어질 수 있어요. 웹캠은 손 트래킹 용도로, 페이셜은 Face ID가 있는 아이폰 또는 아이패드로 사용하시는 것을 권장해요.',
  },
  { q: '뚜따가 뭔가요?', a: glossary.뚜따 },
]

export function ContactPage() {
  const [example, setExample] = useState<Work | null>(null)
  const showExample = (id: string) => setExample(works.find((w) => w.id === id) ?? null)

  return (
    <div className="mx-auto max-w-3xl overflow-x-clip px-5 py-12 md:py-16">
      {/* overflow-x-clip: 단계 넘김 효과(옆으로 24px)가 휴대폰 화면 밖으로 넘쳐 페이지가 축소되지 않게 */}
      <PageTitle name="문의" />
      <h1 className="text-4xl font-bold sm:text-5xl">문의하기</h1>
      <p className="mt-4 leading-relaxed">양식을 작성하고 복사한 뒤 디스코드 채팅에 붙여 넣어 주세요. 문의는 채팅으로만 받아요.</p>
      <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
        편하게 문의 주세요. 답이 없으면 자는 중이에요.
      </p>

      <div className="mt-10">
        <InquiryComposer onShowExample={showExample} />
      </div>

      <section aria-labelledby="faq-title" className="mt-20">
        <h2 id="faq-title" className="text-2xl font-semibold">
          Q&amp;A
        </h2>
        <div className="mt-6 divide-y border-y">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 font-medium outline-none focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="border-muted-foreground size-2 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform group-open:-rotate-[135deg]"
                />
              </summary>
              <p className="text-muted-foreground pb-5 leading-relaxed">
                {f.a}
                {f.owned && (
                  <>
                    {' '}
                    <Link to={routePaths.owned} className="text-foreground font-semibold underline underline-offset-[3px]">
                      보유 상품 보기
                    </Link>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      <WorkViewer work={example} onClose={() => setExample(null)} />
    </div>
  )
}

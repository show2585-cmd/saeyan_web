import { useState } from 'react'
import { Link } from 'react-router-dom'

import { faqs } from '@/entities/commission'
import { findExample, type Work } from '@/entities/work'
import { InquiryComposer } from '@/features/compose-inquiry'
import { WorkViewer } from '@/features/view-work'
import { routePaths, site } from '@/shared/config'
import { PageTitle } from '@/shared/ui'

/** 다른 곳에서 신청하기. 주소가 null인 곳은 빠져요 */
const markets = [
  ['아트머그', site.links.artmug],
  ['크레페', site.links.crepe],
  ['포스타입', site.links.postype],
  ['커넥스페이스', site.links.connex],
].filter((m): m is [string, string] => !!m[1])

export function ContactPage() {
  const [example, setExample] = useState<Work | null>(null)
  const showExample = (id: string) => setExample(findExample(id) ?? null)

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
                {f.link === 'owned' && (
                  <>
                    {' '}
                    <Link to={routePaths.owned} className="text-foreground font-semibold underline underline-offset-[3px]">
                      보유 상품 보기
                    </Link>
                  </>
                )}
                {f.link === 'markets' && (
                  <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    {markets.map(([name, url]) => (
                      <a key={name} href={url} target="_blank" rel="noreferrer" className="text-foreground font-semibold underline underline-offset-[3px]">
                        {name}
                      </a>
                    ))}
                  </span>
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

import type { BoothText } from './avatars'

/** 주의 표시 문구. 앞에 있을수록 먼저 씀 */
const labels = ['방송 불가', '방송 허가 필요', '방송 전 연락', '방송 조건 있음', '기업 불가'] as const
type Label = (typeof labels)[number]

const stream = /방송|스트리밍|버튜버|vtuber|配信|放送|ストリーミング/
/** 방송을 막거나 조건을 거는 말이 아니라 마음대로 써도 된다는 줄 · 문의하는 방법만 적은 줄 */
const fine = /제한(?:은|이|하지)?\s*(?:없|않)|制限(?:はあり|されて|いたし|し|は)[^。]*(?:ません|ない)|不要|불필요|필요\s*없|자유롭게|自由に|감사하겠|幸いです|문의하실 경우|문의는 받지|문의에는|お問い合わせいただく場合|お問い合わせには/
/** 허락을 받아야 한다는 말 */
const permit = /(?:허가|허락|승인)(?:이|가|을|를)?\s*(?:필요|필수|받)|허가를 드리|허가제|(?:許可|許諾)(?:が|を)?(?:必要|必須|得)|許可制/
/** 미리 알려야 한다는 말 */
const tell = /문의\s*부탁|문의해\s*주|(?:사전|미리)\s*(?:에\s*)?(?:문의|연락)|(?:문의|연락)\s*필수|반드시[^\n]*(?:공유|연락|문의)|메[세시]지[^\n]*남겨|(?:必ず|事前)[^\n]*(?:連絡|共有|問い合わせ)|(?:連絡|問い合わせ)[^\n]*必須|ご連絡ください/
const company = /법인|기업|法人|企業/
/** '방송에 쓸 때는' 다음 줄에 조건을 적는 상점이 많아 그때만 다음 줄까지 봄 */
const goesOn = /(?:시|경우|경우에는|때|때는|場合|際)[은는はに、,:\s-]*$|작성하여$|必須となります。?$|준수해 주세요\.?$/

function labelsIn(text: string): Label[] {
  const lines = text.normalize('NFKC').toLowerCase().split('\n').map((l) => l.trim()).filter(Boolean)
  const out: Label[] = []
  lines.forEach((l, i) => {
    if (fine.test(l)) return
    // 기업만 따로 연락하라는 줄은 빼고, '방송이나 기업 이용은 연락'처럼 같이 묶은 줄은 봄
    const onAir = stream.test(l) && (!company.test(l) || /(?:vtuber|配信|방송)[^。.]{0,6}(?:や|および|及び|및|이나|과)\s*(?:法人|企業|법인|기업)/.test(l))
    if (onAir) {
      const here = goesOn.test(l) ? `${l}\n${lines[i + 1] ?? ''}` : l
      if (permit.test(here)) out.push('방송 허가 필요')
      else if (tell.test(l) || (goesOn.test(l) && tell.test(lines[i + 1] ?? ''))) out.push('방송 전 연락')
    }
    if (/(?:법인|기업)[^\n]{0,30}(?:불가|금지)|(?:法人|企業)[^\n]{0,30}(?:不可|禁止)/.test(l) && !/사전|事前/.test(l)) out.push('기업 불가')
  })
  return out
}

/** 상품 글과 이용 규약에서 주의 표시를 찾음. 없으면 빈 글 */
export function findNote({ body, terms }: BoothText): string {
  const found = labelsIn(body)
  if (terms) {
    found.push(...labelsIn(terms.special))
    if (terms.stream === 'no') found.push('방송 불가')
    if (terms.stream === 'ask') found.push('방송 전 연락')
    if (terms.stream === 'rule') found.push('방송 조건 있음')
    if (terms.company === 'no') found.push('기업 불가')
  }
  return labels.find((l) => found.includes(l)) ?? ''
}

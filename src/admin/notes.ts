import type { BoothText } from './avatars'

const stream = /방송|버튜버|vtuber|配信|放送/
/** 방송을 막거나 조건을 거는 말이 아니라 마음대로 써도 된다는 줄 · 문의하는 방법만 적은 줄 */
const fine = /제한(?:은|이|하지)?\s*(?:없|않)|制限(?:はあり|されて|いたし|し|は)[^。]*(?:ません|ない)|不要|불필요|필요\s*없|자유롭게|自由に|감사하겠|幸いです|문의하실 경우|문의는 받지|문의에는|お問い合わせいただく場合|お問い合わせには/
/** 미리 알려야 한다는 말 */
const tell = /문의\s*부탁|문의해\s*주|(?:사전|미리)\s*(?:에\s*)?(?:문의|연락)|(?:문의|연락)\s*필수|반드시[^\n]*(?:공유|연락|문의)|메[세시]지[^\n]*남겨|(?:必ず|事前)[^\n]*(?:連絡|共有|問い合わせ)|(?:連絡|問い合わせ)[^\n]*必須|ご連絡ください/

/** 상품 글에서 주의 표시를 찾음. 없으면 빈 글. 규약을 다른 페이지에 둔 상품은 못 찾음 */
export function findNote(text: BoothText): string {
  const lines = text.body.normalize('NFKC').toLowerCase().split('\n').map((l) => l.trim()).filter(Boolean)
  const some = (test: (line: string, next: string) => boolean) => lines.some((l, i) => !fine.test(l) && test(l, lines[i + 1] ?? ''))
  if (some((l) => stream.test(l) && !/법인|기업|法人|企業/.test(l) && /(?:허가|허락|승인)(?:이|가|을|를)?\s*(?:필요|필수|받)|(?:許可|許諾)(?:が|を)?(?:必要|必須|得)/.test(l))) return '방송 허가 필요'
  // '방송에 쓸 때는' 다음 줄에 연락하라고 적는 상점이 많아 그때만 다음 줄까지 봄
  const asks = (l: string) => /(?:시|경우|때|場合|際)[은는はに、,:]*$|작성하여$|必須となります。?$|준수해 주세요\.?$/.test(l)
  if (some((l, next) => (stream.test(l) && !/법인|기업|法人|企業/.test(l)) && (tell.test(l) || (asks(l) && tell.test(next))))) return '방송 전 연락'
  if (some((l) => /(?:법인|기업)[^\n]{0,30}(?:불가|금지)|(?:法人|企業)[^\n]{0,30}(?:不可|禁止)/.test(l) && !/사전|事前/.test(l))) return '기업 불가'
  return ''
}

import type { ItemRow } from './db'

/** 한글 이름: [BOOTH 상품 번호, 상품 글에 적는 이름들…]. 흔한 낱말과 겹치는 이름(밀크 · 민트 등)은 번호로만 찾음 */
const known: Record<string, [id: number, ...words: string[]]> = {
  마누카: [5058077, 'manuka', 'マヌカ'],
  밀티나: [6538026, 'milltina', 'miltina', 'ミルティナ'],
  시나노: [6106863, 'shinano', 'しなの'],
  아이리: [6082686, 'airi', '愛莉'],
  밀피: [6571299, 'milfy', 'ミルフィ'],
  쇼콜라: [6405390, 'chocolat', 'ショコラ'],
  마요: [8122803, 'mayo', 'まよ'],
  시오: [5650156, 'sio', 'しお'],
  루루네: [5957830, 'rurune', 'ルルネ'],
  루미나: [7502898, 'lumina', 'ルミナ'],
  에쿠: [7328764, 'eku', 'エク'],
  쿠마리: [7928592, 'kumaly', 'kumari', 'クマリ'],
  시폰: [5354471, 'chiffon', 'シフォン'],
  카구야: [8562330, 'kaguya', '輝夜'],
  신라: [4707634, 'shinra', '森羅'],
  플럼: [7770415, 'plum', 'プラム'],
  라임: [4876459, 'lime', 'ライム'],
  라무네: [7699667, 'ramune', 'ラムネ'],
  미즈키: [5132797, 'mizuki', '瑞希'],
  모에: [4667400, 'moe', '萌'],
  미사키: [8325804, 'misaki', '海咲'],
  이치고: [7328789, 'ichigo', 'イチゴ'],
  셀레스티아: [4035411, 'selestia', 'セレスティア'],
  마오: [6846646, 'mao', '真央'],
  라슈샤: [4825073, 'lasyusha', 'ラシューシャ'],
  키펠: [5813187, 'kipfel', 'キプフェル'],
  리리카: [6373683, 'ririka', 'りりか'],
  슈안: [6669962, 'shuan', 'しゅあん'],
  솔트: [8962830, 'salt', 'ソルト'],
  수아라: [8538208, 'suara', 'すあら'],
  코마노: [5260363, 'komano', '狛乃'],
  미나세: [4013951, 'minase', '水瀬'],
  치유: [8942824, 'chiyu', 'ちゆ'],
  키쿄: [3681787, 'kikyo', '桔梗'],
  마메히나타: [4340548, 'mamehinata', 'まめひなた'],
  퓨엣: [8147205, 'fyuett', 'フィユエ'],
  마리시아: [6305948, 'marycia', 'マリシア'],
  린네: [8355117, 'linne', 'リンネ'],
  노쿠아: [9121634, 'nokua', 'ノクア'],
  한카: [6970249, 'hanka', '斑霞'],
  케이: [7806994, 'kei'],
  카나타: [6813995, 'kanata', '彼方'],
  유리: [8670449, 'yuri'],
  하루카: [8591283, 'haruka', 'はるか'],
  루나리: [8273065, 'lunary', 'ルナリィ'],
  나기: [5345398, 'nagi', '凪'],
  카린: [3470989, 'karin', 'カリン'],
  리루: [8062861, 'riru', 'りる'],
  셀레나: [8545785, 'selena', 'セレナ'],
  마야: [3390957, '舞夜'],
  마후유: [5007531, 'mafuyu', '真冬'],
  시라츠메: [6831821, 'shiratsume', 'しらつめ'],
  랩윙: [4993931, 'lapwing'],
  미레도: [8906276, 'miredo', 'ミレド'],
  갈네라: [9260582, 'galnera', 'ガルネラ'],
  포와리: [8352244, 'powari', 'ぽわり'],
  미셸라: [8916626, 'michella', 'ミシェラ'],
  비비안: [8910263, 'vivian'],
  레피: [9016663, 'repi', 'レピ'],
  안도: [9307825, '杏藤'],
  시우시우: [8426340, 'siusiu', 'シウシウ'],
  미다리스: [8775542, 'midaris', 'ミダリス'],
  리나시타: [7475899, 'rinasciita', 'リナシータ'],
  무무스: [6951878, 'mumus'],
  유메카: [8672657, 'yumeka', 'ゆめか'],
  우라라: [8166471, 'urara', 'うらら'],
  노치카: [7363489, 'nochica', 'ノーチカ'],
  쿠타: [0, 'くうた'],
  울페리아: [2709610, 'wolferia', 'ウルフェリア'],
  히치: [7122020, 'hichi', 'ヒッチ'],
  리콜리스: [8501525, 'licolis', 'りこりす'],
  그루스: [3190100, 'grus'],
  유기미요: [4358508, 'yugimiyo', 'ユギミヨ'],
  라스크: [2559783],
  밀크: [2953391],
  민트: [2258111],
  애쉬: [3234473],
  리아리스: [2146588],
  키샤: [6655159, 'キシャ'],
}

/** 아바타를 부르는 모든 이름 (상품 이름에서 빼는 데 씀) */
export const avatarWords = new Set(Object.entries(known).flatMap(([name, [, ...words]]) => [name, ...words]))
/** 아바타 상품이면 영문 이름. 모르는 번호면 빈 글 */
export const avatarNameOf = (id: string) => {
  const word = Object.values(known).find((a) => String(a[0]) === id)?.[1]
  return word && /^[a-z]/.test(word) ? word[0].toUpperCase() + word.slice(1) : ''
}

const clean = (s: string) => s.normalize('NFKC').toLowerCase()
/** 같은 종류의 글자가 앞뒤로 이어지면 다른 낱말로 봄 (예: 少しお得 속의 しお) */
const around = (w: string) => (/[a-z]/.test(w) ? 'a-z' : /[ァ-ヴ]/.test(w) ? 'ァ-ヴー' : /[ぁ-ん]/.test(w) ? 'ぁ-ん' : /[가-힣]/.test(w) ? '가-힣' : '')
const hasWord = (text: string, word: string) => {
  const side = around(word)
  const w = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(side ? `(?<![${side}])${w}(?![${side}])` : w).test(text)
}

/** 됨 · 따로 문의 · 안 됨 · 조건부 */
type Answer = 'ok' | 'ask' | 'no' | 'rule' | null

export interface BoothText {
  title: string
  body: string
  tags: string[]
  /** 상품 페이지에 걸린 이용 규약(VN3 양식)에서 읽은 것. 못 읽으면 null */
  terms?: { stream: Answer; company: Answer; special: string } | null
  hasTerms?: boolean
}

/** 상품 글에서 대응 아바타를 찾음. count는 제목에 적힌 대응 수(없으면 찾은 수) */
export function findAvatars(text: BoothText, items: ItemRow[]): { avatars: string[]; count: number } {
  const dict = new Map(Object.entries(known).map(([name, [id, ...words]]) => [name, { ids: id ? [String(id)] : [], words: [clean(name), ...words] }]))
  // 보유 상품에 넣은 아바타는 사전에 없어도 찾음
  for (const r of items) {
    const name = r.avatars[0]
    if (!r.tabs.includes('avatar') || !name) continue
    const a = dict.get(name)
    if (a) a.ids.push(r.id)
    else dict.set(name, { ids: [r.id], words: [clean(name), clean(r.name)] })
  }
  const title = clean(text.title)
  // 체형 키 이름에 붙은 '(ririka)' 같은 말은 대응 아바타가 아님
  const body = clean(`${text.title}\n${text.body}`).replace(/(?:breast|hip|waist|preset|body|胸|大き|小さ)[^\n(]*\([^)\n]*\)/g, ' ')
  const tags = clean(text.tags.join('\n'))
  const count = Number(title.match(/(\d+)\s*(?:体|人|アバター|avatar|아바타|対応|대응)/)?.[1] ?? 0)

  const pick = (test: (a: { ids: string[]; words: string[] }) => boolean) => [...dict].filter(([, a]) => test(a)).map(([name]) => name)
  const linked = pick((a) => a.ids.some((id) => new RegExp(`items/${id}(?!\\d)`).test(body)))
  let avatars = linked
  // 링크 수가 제목의 대응 수와 같으면 그대로 믿고, 아니면 이름으로도 찾음
  if (!count || linked.length !== count) avatars = pick((a) => linked.some((n) => dict.get(n) === a) || a.words.some((w) => hasWord(body, w)))
  // 글에 거의 안 적은 상품은 태그에서 보탬
  if (avatars.length < count || !avatars.length) {
    const more = pick((a) => a.words.some((w) => hasWord(tags, w))).filter((n) => !avatars.includes(n))
    if (!count || avatars.length + more.length <= count) avatars = [...avatars, ...more]
  }
  return { avatars, count: Math.max(count, avatars.length) }
}

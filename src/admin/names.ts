import { avatarWords } from './avatars'

const sale = /sale|セール|세일|할인|割引|%\s*off|\bfree\b|無料|무료|おまけ|記念|期間限定|black friday|debut|open hot|발매|発売/i
const count = /\d+\s*(?:⊳\s*\d+\s*)?(?:体|人|アバター|avatars?|아바타|対応|대응)/i
const about = /^(?:pb|animation|vrc(?:hat)?(?:対応|想定|可)?|vrc hair|for vrchat|update|remake|new|re|全?\d+色|\d+\s*colors?.*|3d.*|オリジナル.*|.*3dモデル.*|.*想定.*|.*대응|.*対応.*|複数.*)$/i
const letters = (s: string) => (s.match(/[a-z]/gi) ?? []).length

/** 아바타 이름만 늘어놓은 글 ('ミルティナ, Milltina') */
const onlyAvatars = (s: string) => {
  const words = s.toLowerCase().replace(/対応|대응|専用|전용|用/g, '').split(/[\s,/&+・::]+/).filter(Boolean)
  return words.length > 0 && words.every((w) => avatarWords.has(w))
}
const junk = (s: string) => !s || sale.test(s) || count.test(s) || about.test(s) || /^[\d\s/:~%.,-]+$/.test(s)

const fixWords = (s: string) =>
  s
    .replace(/make ?up texture/i, 'Makeup')
    .replace(/make up/i, 'Makeup')
    .replace(/\s*eye ?texture/i, ' Eye Texture')
    .trim()
    .replace(/(^|\s)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase())

/** 꾸밈 글자(𝑁𝑖𝑦𝑎)를 보통 글자로 */
export const plainText = (s: string) => s.normalize('NFKC').trim()

/** 상점 제목에서 세일 · 대응 수 · 그림 글자를 빼고 상품 이름만 남김. 영문 이름이 있으면 그것만 */
export function cleanName(title: string): string {
  const t = title
    .normalize('NFKC')
    .replace(/\u200d|\ufe0f/g, '')
    .replace(/_/g, ' ')
    // 그림 글자 사이에 적은 세일 문구
    .replace(/\p{Extended_Pictographic}/gu, '|')
    .replace(/[✦✧𖧵]+/gu, '|')
    .replace(/[♡♥✩★☆⋆❤ʚɞ⁘⑅｡。°•⛓]+/gu, ' ')
    .replace(/LV\.\d+\+?/gi, ' ')
    .replace(/#\S+/g, ' ')
    // 괄호는 안의 글이 이름일 때만 남김
    .replace(/[[【〈《「『(<{]([^[\]【】〈〉《》「」『』()<>{}]*)[\]】〉》」』)>}]/g, (_, s: string) => (junk(s.trim()) || onlyAvatars(s.trim()) ? '|' : `|${s}|`))
    .replace(/\d+\s*(?:avatars?|アバター|아바타)?\s*(?:対応|대응)|\d+\s*avatars?|ver\.?\s*[\d.]+|\d+\s*colou?rs?|\d+%\s*off/gi, '|')
  const parts = t
    .split(/[|/~+!\n]|::|>>|\s-\s|\s-(?=\S)|(?<=\S)-\s/)
    .map((s) => s.replace(/^[\s\-:,.&]+|[\s\-:,&]+$/g, '').replace(/\s+/g, ' '))
    .filter((s) => !junk(s) && !onlyAvatars(s))
  // 영문이 있는 조각에서는 같이 적은 일본어 · 한국어를 뺌
  const english = parts.filter((s) => letters(s) >= 3).map((s) => s.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]+/gu, ' ').replace(/\s+/g, ' ').trim())
  const kinds = /^(?:eye|make ?up|hair|body|face)?\s*(?:make ?up|texture|eye|hair)s?$/i
  const main = english.find((s) => !kinds.test(s))
  // 영문 이름이 없으면 일본어 · 한국어 이름 그대로, 그것도 없으면 괄호 밖에 남은 글
  if (!main) return fixWords(parts.sort((a, b) => b.length - a.length)[0] ?? (t.split('|').map((s) => s.trim()).find((s) => s && !count.test(s) && !sale.test(s)) || title.normalize('NFKC').trim()))
  const kind = english.find((s) => s !== main && kinds.test(s))
  return fixWords([main, kind].filter(Boolean).join(' '))
}

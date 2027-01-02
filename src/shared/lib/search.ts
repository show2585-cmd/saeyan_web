/** 검색용 글: 대소문자 · 띄어쓰기 · 기호 · 글자 위 점(é → e)을 무시 */
export const searchText = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')

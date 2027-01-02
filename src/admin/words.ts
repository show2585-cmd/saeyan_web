/** 쉼표 · 줄바꿈으로 나눈 말. 빈 것과 겹치는 것은 뺌 */
export const splitWords = (s: string) => [...new Set(s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean))]

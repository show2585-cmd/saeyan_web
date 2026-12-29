import {
  HAIR_COLOR_STYLES,
  optionGroups,
  optionPrice,
  setInclusion,
  sets,
  singleTypes,
  won,
  type OptionGroup,
} from '@/entities/commission'
import { splitLinks } from '@/entities/booth-item'

export type Kind = 'debut' | 'personal' | 'single'
export const kinds: { value: Kind; label: string }[] = [
  { value: 'debut', label: '데뷔세트' },
  { value: 'personal', label: '개인작' },
  { value: 'single', label: '단독 작업' },
]
export const programs = ['VSF', 'Meligo', 'Warudo'] as const
export const uses = ['개인 방송', '기업 · 굿즈 등', '기타'] as const

export interface InquiryForm {
  name: string
  kind: Kind
  /** 데뷔세트 · 개인작 프로그램 (sets.*.list 인덱스) */
  platform: number
  /** 개인작 작품 이름 */
  work: string
  /** 단독 작업 종류 (singleTypes 인덱스). 여러 개 · 비워도 됨 (뚜따 · 옵션만 맡길 때) */
  singles: number[]
  /** 바디 교체 시 사용 프로그램 */
  use: (typeof uses)[number]
  date: string
  review: '네' | '아니요'
  gift: string
  /** 환불 규정 동의. 고르기 전에는 빈 값 */
  refund: '' | '읽었고 동의함' | '미동의'
  links: string
  look: string
  etc: string
  /** 개인작 창의 '이 아바타로 견적 내기'로 왔을 때 그 아바타에 들어간 옵션. 비어 있으면 묶음 없음 */
  bundle: string[]
  /** 묶음 중 체크된 옵션 (체크한 만큼 금액에 더함) */
  bundleOn: string[]
  /** 묶음 중 금액 없이 들어가는 옵션 */
  bundleFree: string[]
}

export const initialForm: InquiryForm = {
  name: '',
  kind: 'debut',
  platform: 0,
  work: '',
  singles: [],
  use: '개인 방송',
  date: '',
  review: '네',
  gift: '미정',
  refund: '',
  links: '',
  look: '',
  etc: '',
  bundle: [],
  bundleOn: [],
  bundleFree: [],
}

/** 옵션 수량. 키는 `${그룹 인덱스}-${행 인덱스}` */
export type Counts = Record<string, number>

export const countKey = (gi: number, ri: number) => `${gi}-${ri}`

const isSet = (kind: Kind) => kind === 'debut' || kind === 'personal'
/** 단독 작업에서 고른 종류 (singleTypes 순서대로) */
export const pickedSingles = (f: InquiryForm) => singleTypes.filter((_, i) => f.singles.includes(i))
export const hasBodySwap = (f: InquiryForm) => pickedSingles(f).some((s) => s.label === '바디 교체')

/** 아바타 묶음 옵션의 금액 (무료면 0) */
export const bundlePrice = (f: InquiryForm, name: string) => (f.bundleFree.includes(name) ? 0 : optionPrice(name))

/** 개인작 아바타 묶음이 보이는지 (개인작 버튼으로 들어와 개인작을 고른 상태) */
export const hasBundle = (f: InquiryForm) => f.kind === 'personal' && f.bundle.length > 0

/** 고른 작업 기준 프로그램. 단독 작업은 프로그램을 고르지 않음 */
export function currentProgram(f: InquiryForm): string {
  if (isSet(f.kind)) return sets.debut.list[f.platform].name
  return ''
}

/** 후기 이벤트는 최종 결제 금액이 이 이상일 때만 (선물은 결제 금액을 바꾸지 않으므로 선물 없이 계산) */
export const REVIEW_MIN = 100000
export const reviewEligible = (f: InquiryForm, counts: Counts) => build(f, counts, false).total >= REVIEW_MIN

function giftAllowance(name: string, f: InquiryForm, counts: Counts): number {
  if (f.review !== '네' || !reviewEligible(f, counts)) return 0
  const g = f.gift
  if (g === '특수 표정 1개' && name === '특수 표정 (1개)') return 1
  if (g === '투톤 · 브릿지 · 그라데이션 1개' && HAIR_COLOR_STYLES.includes(name)) {
    // 셋 중 먼저 담은 1개에만 선물 적용
    const gi = optionGroups.findIndex((x) => x.title === '텍스쳐')
    const first =
      gi < 0
        ? undefined
        : HAIR_COLOR_STYLES.find((n) => {
            const ri = optionGroups[gi].rows.findIndex((r) => r.name === n)
            return ri >= 0 && (counts[countKey(gi, ri)] || 0) > 0
          })
    return !first || first === name ? 1 : 0
  }
  if (g === '상품에 없는 색상 변경 2개' && name === '상품에 없는 색상으로 변경 (1개)') return 2
  if (g === '전용 헤어 또는 의상 1개 뚜따' && name === '전용 헤어 · 의상 (1개)') return 1
  return 0
}

export interface OptionState {
  /** 포함 배지 문구 (포함, 후기 선물 N개 포함 등) */
  included: string
  /** 기본 포함 수량. Infinity면 고를 필요 없음 */
  limit: number
  /** 고를 수 없는 이유 */
  blocked: string
  /** 아바타 묶음에 있어서 일반 목록에서 뺌 */
  hidden: boolean
}

export function optionState(
  group: OptionGroup,
  name: string,
  f: InquiryForm,
  counts: Counts,
  useGift = true,
): OptionState {
  let included = setInclusion(name, f.kind)
  let limit = included === '1개 포함' ? 1 : included ? Infinity : 0
  const program = currentProgram(f)
  if (isSet(f.kind) && group.title === '파일 추가' && name.split(' ')[0] === program) {
    included = '선택 파일 포함'
    limit = Infinity
  }
  const gift = useGift ? giftAllowance(name, f, counts) : 0
  if (gift && limit !== Infinity) {
    limit += gift
    included = `후기 선물 ${gift}개 포함`
  }
  // 오픈 이벤트: 데뷔세트 · 개인작은 전용 헤어 · 의상 뚜따 1개 무료 (이벤트가 끝나면 이 블록만 지움)
  if (isSet(f.kind) && name === '전용 헤어 · 의상 (1개)') {
    limit += 1
    included = gift ? `오픈 이벤트 · 후기 선물 ${gift + 1}개 포함` : '오픈 이벤트 1개 포함'
  }
  let blocked = ''
  if (group.title === 'MagicaCloth2' && program === 'VSF') {
    const fi = optionGroups.findIndex((x) => x.title === '파일 추가')
    const hasOther =
      fi >= 0 &&
      optionGroups[fi].rows.some(
        (r, i) => (r.name === 'Meligo' || r.name === 'Warudo (기본 씬 포함)') && (counts[countKey(fi, i)] || 0) > 0,
      )
    if (!hasOther) blocked = 'VSF 불가'
  }
  if ((name === 'AFK' || name === '이모션 팝') && program && program !== 'Warudo') {
    const fi = optionGroups.findIndex((x) => x.title === '파일 추가')
    const hasWarudo =
      fi >= 0 &&
      optionGroups[fi].rows.some(
        (r, i) => r.name === 'Warudo (기본 씬 포함)' && (counts[countKey(fi, i)] || 0) > 0,
      )
    if (!hasWarudo) blocked = 'Warudo 전용'
  }
  // 단독 작업에서 바디 교체를 이미 골랐으면 뚜따 목록의 바디 교체는 뺌 (두 번 담기지 않게)
  const hidden =
    (hasBundle(f) && f.bundle.includes(name)) || (f.kind === 'single' && name === '바디 교체' && hasBodySwap(f))
  return { included, limit, blocked, hidden }
}

/** 고를 수 없게 된 옵션의 수량은 0으로 되돌림 (원본 update()와 같은 동작) */
export function sanitizeCounts(f: InquiryForm, counts: Counts): Counts {
  const next = { ...counts }
  optionGroups.forEach((g, gi) =>
    g.rows.forEach((r, ri) => {
      const s = optionState(g, r.name, f, next)
      if (s.limit === Infinity || s.blocked || s.hidden) delete next[countKey(gi, ri)]
    }),
  )
  return next
}

export function build(f: InquiryForm, counts: Counts, useGift = true) {
  let work: string
  let base: number
  if (f.kind === 'debut' || f.kind === 'personal') {
    const x = sets[f.kind].list[f.platform]
    base = x.price
    work =
      `${sets[f.kind].label} (${x.name})` +
      (f.kind === 'personal' ? ` · 작품 이름: ${f.work.trim() || '(미정)'}` : '')
  } else {
    const ss = pickedSingles(f)
    base = ss.reduce((a, s) => a + s.price, 0)
    const fbx = ss.filter((s) => s.label !== '바디 교체').map((s) => s.label.replace(/만$/, ''))
    const parts = [
      ...(fbx.length ? [`${fbx.join(' + ')} (FBX 전달)`] : []),
      ...(hasBodySwap(f) ? ['바디 교체'] : []),
    ]
    work = parts.length ? `단독 작업 · ${parts.join(' + ')}` : '단독 작업 · 추가 옵션만'
  }
  const picked: string[] = []
  let extra = 0
  if (hasBundle(f)) {
    f.bundle.forEach((name) => {
      if (!f.bundleOn.includes(name)) return
      picked.push(`${name} (이 아바타 포함)`)
      extra += bundlePrice(f, name)
    })
  }
  optionGroups.forEach((g, gi) =>
    g.rows.forEach((r, ri) => {
      const s = optionState(g, r.name, f, counts, useGift)
      const c = g.soon || s.limit === Infinity || s.blocked || s.hidden ? 0 : counts[countKey(gi, ri)] || 0
      if (c) {
        picked.push(`${r.name} ${c}개`)
        extra += r.price * c
      }
    }),
  )
  return { work, base, extra, total: base + extra, picked }
}

export const totalHint = () => '최종 금액은 상담 후 확정돼요'

/** 원하시는 느낌은 개인작(완성 작품)에서는 받지 않음 */
export const showsLook = (kind: Kind) => kind !== 'personal'

/** 상품 링크: 새얀 보유는 상품 이름으로, 미보유는 링크 그대로 (선물하기 필요) */
function linksBlock(links: string): string {
  const { owned, notOwned, notes } = splitLinks(links)
  if (!owned.length && !notOwned.length) return notes.length > 1 ? '\n' + notes.join('\n') : ' ' + (notes[0] ?? '')
  return [
    '',
    ...(owned.length ? [`[새얀 보유] ${owned.map((b) => b.name).join(', ')}`] : []),
    ...(notOwned.length ? ['[미보유 · 선물 필요]', ...notOwned] : []),
    ...notes,
  ].join('\n')
}

export function inquiryText(f: InquiryForm, counts: Counts): string {
  const r = build(f, counts)
  const personal = f.kind === 'personal'
  const block = (v: string) => {
    v = v.trim()
    return v ? (v.includes('\n') ? '\n' + v : ' ' + v) : ' '
  }
  // 후기 이벤트 대상이 아니면 그 줄을 빼고 번호를 이어서 매긴다
  let no = 0
  const L = (t: string) => `${++no}. ${t}`
  return [
    '[새얀 3D 커미션 문의 · 디스코드 전용]',
    L(`영문 활동명: ${f.name.trim()}`),
    L(`원하는 작업: ${r.work}`),
    L(`추가 옵션: ${r.picked.length ? r.picked.join(', ') : '없음'}`),
    L(`사용 용도: ${f.use}`),
    L(`희망 완료일 (작업 기간보다 여유 있게): ${f.date.trim()}`),
    ...(reviewEligible(f, counts) ? [L(`후기 이벤트 참여: ${f.review}${f.review === '네' ? ' · 선물: ' + f.gift : ''}`)] : []),
    L(`상품 링크:${linksBlock(f.links)}`),
    ...(personal ? [] : [L(`원하시는 느낌:${block(f.look)}`)]),
    L(`기타 문의:${block(f.etc)}`),
    L(`환불 규정: 작업 시작 후에는 부분 환불만 가능하며, 페이셜 컨펌 후부터는 환불 불가${personal ? ' (개인작은 최종 파일 전달 후 불가)' : ''} → ${f.refund || '미선택'}`),
    L(`예상 금액: ${won(r.total)} (디스코드 문의 기준, 최종 금액은 상담 후 확정)`),
    ...(personal ? [] : ['(참고 이미지는 문의 창에 직접 첨부해 주세요)']),
  ].join('\n')
}

/** 비어 있으면 알려 줄 칸 (복사는 막지 않음). step은 해당 칸이 있는 단계 */
export const requiredFields = [
  { field: 'name', label: '영문 활동명', step: 0 },
  { field: 'links', label: '상품 링크', step: 3 },
  { field: 'look', label: '원하시는 느낌', step: 3 },
  { field: 'refund', label: '환불 규정 동의', step: 4 },
] as const

export function missingFields(f: InquiryForm, counts: Counts) {
  const missing: { field: string; label: string; step: number }[] = []
  // 단독 작업은 작업 종류와 추가 옵션이 둘 다 비었을 때만 알려 줌
  if (f.kind === 'single' && !f.singles.length && !build(f, counts).picked.length)
    missing.push({ field: 'single', label: '작업 종류 또는 추가 옵션', step: 0 })
  requiredFields.forEach((r) => {
    if (r.field === 'look' && !showsLook(f.kind)) return
    if (!f[r.field].trim()) missing.push(r)
  })
  return missing
}

export const steps = ['작업 선택', '추가 옵션', '용도와 일정', '참고 내용', '확인 후 복사'] as const

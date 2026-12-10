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
  /** 단독 작업 종류 (singleTypes 인덱스) */
  single: number
  /** 바디 교체 시 사용 프로그램 */
  bodyprog: (typeof programs)[number]
  use: (typeof uses)[number]
  date: string
  review: '네' | '아니요'
  gift: string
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
  single: 0,
  bodyprog: 'VSF',
  use: '개인 방송',
  date: '',
  review: '네',
  gift: '미정',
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
const singleLabel = (f: InquiryForm) => singleTypes[f.single].label

/** 아바타 묶음 옵션의 금액 (무료면 0) */
export const bundlePrice = (f: InquiryForm, name: string) => (f.bundleFree.includes(name) ? 0 : optionPrice(name))

/** 개인작 아바타 묶음이 보이는지 (개인작 버튼으로 들어와 개인작을 고른 상태) */
export const hasBundle = (f: InquiryForm) => f.kind === 'personal' && f.bundle.length > 0

/** 고른 작업 기준 프로그램. 단독 작업은 바디 교체일 때만 프로그램이 있음 */
export function currentProgram(f: InquiryForm): string {
  if (isSet(f.kind)) return sets.debut.list[f.platform].name
  return singleLabel(f) === '바디 교체' ? f.bodyprog : ''
}

function giftAllowance(name: string, f: InquiryForm, counts: Counts): number {
  if (f.review !== '네') return 0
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
  /** 포함 배지 문구 (세트 포함, 후기 선물 N개 포함 등) */
  included: string
  /** 기본 포함 수량. Infinity면 고를 필요 없음 */
  limit: number
  /** 고를 수 없는 이유 */
  blocked: string
  /** 아바타 묶음에 있어서 일반 목록에서 뺌 */
  hidden: boolean
}

export function optionState(group: OptionGroup, name: string, f: InquiryForm, counts: Counts): OptionState {
  let included = setInclusion(name, f.kind)
  let limit = included === '1개 포함' ? 1 : included ? Infinity : 0
  const program = currentProgram(f)
  if (isSet(f.kind) && group.title === '파일 추가' && name.split(' ')[0] === program) {
    included = '선택 파일 포함'
    limit = Infinity
  }
  const gift = giftAllowance(name, f, counts)
  if (gift && limit !== Infinity) {
    limit += gift
    included = `후기 선물 ${gift}개 포함`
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
  const hidden = hasBundle(f) && f.bundle.includes(name)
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

export function build(f: InquiryForm, counts: Counts) {
  let work: string
  let base: number
  if (f.kind === 'debut' || f.kind === 'personal') {
    const x = sets[f.kind].list[f.platform]
    base = x.price
    work =
      `${sets[f.kind].label} (${x.name})` +
      (f.kind === 'personal' ? ` · 작품 이름: ${f.work.trim() || '(미정)'}` : '')
  } else {
    const s = singleTypes[f.single]
    base = s.price
    work = s.work + (s.label === '바디 교체' ? ` (${f.bodyprog})` : '')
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
      const s = optionState(g, r.name, f, counts)
      const c = s.limit === Infinity || s.blocked || s.hidden ? 0 : counts[countKey(gi, ri)] || 0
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

export function inquiryText(f: InquiryForm, counts: Counts): string {
  const r = build(f, counts)
  const personal = f.kind === 'personal'
  const block = (v: string) => {
    v = v.trim()
    return v ? (v.includes('\n') ? '\n' + v : ' ' + v) : ' '
  }
  return [
    '[새얀 3D 커미션 문의]',
    `1. 영문 활동명: ${f.name.trim()}`,
    `2. 원하는 작업: ${r.work}`,
    `3. 추가 옵션: ${r.picked.length ? r.picked.join(', ') : '없음'}`,
    `4. 사용 용도: ${f.use}`,
    `5. 희망 완료일 (작업 기간보다 여유 있게): ${f.date.trim()}`,
    `6. 후기 이벤트 참여: ${f.review}${f.review === '네' ? ' · 선물: ' + f.gift : ''}`,
    `7. BOOTH 상품 링크:${block(f.links)}`,
    ...(personal ? [] : [`8. 원하시는 느낌:${block(f.look)}`]),
    `${personal ? 8 : 9}. 기타 문의:${block(f.etc)}`,
    `${personal ? 9 : 10}. 예상 금액: ${won(r.total)} (최종 금액은 상담 후 확정)`,
    ...(personal ? [] : ['(참고 이미지는 문의 창에 직접 첨부해 주세요)']),
  ].join('\n')
}

/** 비어 있으면 알려 줄 칸 (복사는 막지 않음). step은 해당 칸이 있는 단계 */
export const requiredFields = [
  { field: 'name', label: '영문 활동명', step: 0 },
  { field: 'links', label: 'BOOTH 상품 링크', step: 3 },
  { field: 'look', label: '원하시는 느낌', step: 3 },
] as const

export function missingFields(f: InquiryForm) {
  return requiredFields.filter((r) => {
    if (r.field === 'look' && !showsLook(f.kind)) return false
    return !f[r.field].trim()
  })
}

export const steps = ['작업 선택', '추가 옵션', '용도와 일정', '참고 내용', '확인 후 복사'] as const

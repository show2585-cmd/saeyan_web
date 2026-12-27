/**
 * 커미션 가격 데이터. 가격이 바뀌면 여기만 고치면 됩니다.
 * (원본 사이트의 SETS / GROUPS 데이터를 그대로 옮김)
 */

export interface PlatformPrice {
  name: 'VSF' | 'Meligo' | 'Warudo'
  price: number
}

/** 직거래 가격: 아트머그 커미션 페이지보다 싸게 (추가 옵션 가격은 같음) */
export const sets = {
  debut: {
    label: '데뷔세트',
    list: [
      { name: 'VSF', price: 220000 },
      { name: 'Meligo', price: 240000 },
      { name: 'Warudo', price: 260000 },
    ] as PlatformPrice[],
  },
  personal: {
    label: '개인작',
    // 데뷔세트 가격 + 반응형 눈웃음 + 추가 표정 2종 (개인작에 이미 작업해 둠)
    list: [
      { name: 'VSF', price: 270000 },
      { name: 'Meligo', price: 290000 },
      { name: 'Warudo', price: 310000 },
    ] as PlatformPrice[],
  },
} as const

export const singleTypes = [
  { label: '성형만', work: '성형만 (FBX 전달)', desc: '블렌더 성형 · FBX 파일로 전달', price: 50000 },
  { label: '페이셜만', work: '페이셜만 (FBX 전달)', desc: 'ARKit 52 페이셜 · FBX 파일로 전달', price: 160000 },
  { label: '바디 교체', work: '바디 교체', desc: '피부 텍스처 맞춤 포함\n바디로 사용할 아바타는 새얀이 보유하지 않은 경우 BOOTH 선물하기로 보내 주세요', price: 30000 },
] as const

/** 데뷔세트 구성 (원본 사이트 SETS.debut의 items · note · 프로그램별 물리 · 그림자 · 제공 파일) */
export const setIncludes = ['블렌더 성형', 'ARKit 52 페이셜', '전용 헤어 · 의상 각 1', '뽀잉눈', '특수 표정 3종 (하트 · 반짝 · 빙글)'] as const
export const setNotes = ['가슴 물리는 별도 옵션이에요.', 'BOOTH 상품 구매 비용은 포함되지 않아요.', '특수 표정 모양은 베이스 아바타마다 달라질 수 있어요.'] as const
export const programFeatures: Record<PlatformPrice['name'], { physics: string; shadow: string; file: string; extra?: string }> = {
  VSF: { physics: '상반신 물리', shadow: '실시간 그림자', extra: 'Shoost 세팅', file: 'VSF(VSeeFace) 파일 제공' },
  Meligo: { physics: '전신 물리', shadow: '페이크 쉐도우', file: 'Meligo 파일 제공' },
  Warudo: { physics: '전신 물리', shadow: '페이크 쉐도우', file: 'Warudo 기본 씬 파일 제공' },
}
/** 개인작 안내 (원본 사이트 '개인작 구매 안내') */
export const personalNotes = [
  '성형과 페이셜이 이미 완성되어 있어 작업 기간이 단축돼요.',
  '성형과 페이셜은 작업 오류를 제외하고 수정할 수 없어요.',
  '데뷔세트 구성 + 반응형 눈웃음 + 추가 표정 2종',
  '전용 헤어 1개와 전용 의상 1개의 적용 작업이 포함되며, 이미지 속 헤어, 의상, 색상은 예시예요.',
  '판매된 개인작은 포트폴리오에 계속 공개되며, 비공개를 원하시면 포트폴리오 비공개 옵션을 추가해 주세요.',
] as const

export interface OptionRow {
  name: string
  desc?: string
  price: number
}

export interface OptionGroup {
  title: string
  rows: OptionRow[]
}

/** 문의 양식에서 수량을 고를 수 있는 추가 옵션 (가격이 정해진 항목만) */
const allOptionGroups: (OptionGroup & { hidden?: boolean })[] = [
  {
    title: '뚜따 (헤어 · 의상 등)',
    rows: [
      { name: '전용 헤어 · 의상 (1개)', price: 10000 },
      { name: '비전용 헤어 (1개)', price: 15000 },
      { name: '비전용 의상 (1개)', desc: '체형에 맞춰 수정 · 복잡한 의상은 상담 후 조정', price: 30000 },
      {
        name: '바디 교체',
        desc: '피부 텍스처 맞춤 포함\n바디로 사용할 아바타는 새얀이 보유하지 않은 경우 BOOTH 선물하기로 보내 주세요',
        price: 30000,
      },
      { name: '동물 귀 · 꼬리 · 액세서리 (1개)', price: 5000 },
      { name: '가슴 물리 (아바타당 1개)', desc: '맡기신 옷 전부에 적용', price: 5000 },
      { name: '옷장 리모컨', desc: '옷장을 리모컨으로 갈아입기, 단축키 지원', price: 15000 },
    ],
  },
  {
    title: 'MagicaCloth2',
    rows: [
      {
        name: 'MagicaCloth2 첫 세팅',
        desc: 'SpringBone 대신 MagicaCloth2로 물리를 넣을 때 아바타당 1회 콜라이더 세팅이 필요해요.',
        price: 30000,
      },
      { name: 'MagicaCloth2 헤어 (1개)', price: 15000 },
      { name: 'MagicaCloth2 의상 · 간단 (1개)', desc: '상의, 짧은 치마 등', price: 15000 },
      { name: 'MagicaCloth2 의상 · 복잡 (1개)', desc: '긴 치마, 코트, 여러 겹 프릴 등', price: 25000 },
      { name: 'MagicaCloth2 가슴 물리 (의상 1개)', price: 10000 },
    ],
  },
  {
    title: 'PotaToon',
    rows: [
      {
        name: 'PotaToon 변환',
        desc: '아바타 + 헤어 1 · 의상 1 포함 · Meligo 전용 (Warudo Pro는 문의해 주세요)',
        price: 45000,
      },
      { name: 'PotaToon 헤어 추가 (1개)', price: 5000 },
      { name: 'PotaToon 의상 추가 (1개)', price: 10000 },
    ],
  },
  {
    title: '외형 · 연출',
    rows: [
      {
        name: '헤어 스텐실 (헤어 1개)',
        desc: '눈썹과 눈이 앞머리 너머로 비쳐 보이는 효과 · 비침 강도 조절 가능',
        price: 15000,
      },
      { name: '뽀잉눈', price: 25000 },
      { name: '반응형 눈웃음', desc: '웃으면 웃는 눈으로 전환', price: 30000 },
      { name: '동물 귀 페이셜 연동', price: 20000 },
      { name: '실시간 그림자', desc: 'VSF 전용', price: 20000 },
      { name: '페이크 쉐도우', desc: 'Warudo · Meligo 전용', price: 20000 },
      { name: 'AFK', desc: '자리를 비우면 잠드는 모션 + Zzz 파티클 · Warudo 전용', price: 25000 },
      { name: '이모션 팝', desc: '표정에 맞춰 하트 · 땀 · 꽃 등이 나오는 효과 · Warudo 전용', price: 10000 },
    ],
  },
  {
    title: '표정',
    rows: [
      { name: '특수 표정 (1개)', desc: '하트 · 반짝 · 빙글 · >< 등 베이스 아바타에 있는 표정을 토글로\n모양은 베이스 아바타마다 달라질 수 있어요', price: 3000 },
      { name: '추가 표정 (1개)', desc: '아와와 · 세모입 등 직접 만들어 토글로', price: 8000 },
      { name: '특수 표정 제작 (1개)', desc: '베이스 아바타에 없는 특수 표정 제작', price: 15000 },
    ],
  },
  {
    title: '텍스쳐',
    rows: [
      { name: '상품에 없는 색상으로 변경 (1개)', desc: '헤어 · 의상 등', price: 5000 },
      { name: '투톤 · 브릿지 · 그라데이션 (색상 1개)', desc: '색상 포함', price: 10000 },
    ],
  },
  {
    title: '파일 추가',
    hidden: true,
    rows: [
      { name: 'VSF (VSeeFace)', price: 60000 },
      { name: 'Meligo', price: 80000 },
      { name: 'Warudo (기본 씬 포함)', price: 100000 },
      {
        name: '유니티 패키지',
        desc: 'FBX · 세팅 포함 (상품 및 상품 기반 파일 제외)',
        price: 30000,
      },
    ],
  },
  {
    title: 'VRC 추가',
    rows: [
      {
        name: 'VRC 변환',
        desc: 'VRC 입 · 눈 키 작업 · 옷장 연결\n전용 헤어 · 의상 각 1 포함 · PhysBone 물리 재세팅',
        price: 40000,
      },
      {
        name: 'VRChat MMD 표정 대응',
        desc: 'VRC 변환에 추가하는 옵션\nMMD 기본 표정 28종 대응 · 조정 (눈 · 입 · 눈썹)\n성형한 얼굴에 맞춰 표정별 조정 · 특수 모프 미포함',
        price: 40000,
      },
      {
        name: '헤어 · 의상 추가 변환 (1개)',
        desc: '이미 뚜따한 파츠만 · 새 파츠는 뚜따 값만',
        price: 5000,
      },
      { name: '표정 프리셋 추가 (1개)', price: 3000 },
      {
        name: '업로드 파일 분리 (1개)',
        desc: '옷장은 한 파일 최대 3벌 · 용량에 따라 파일 분리가 필요할 수 있어요',
        price: 10000,
      },
    ],
  },
  {
    title: '기타',
    rows: [
      { name: '포트폴리오 비공개', desc: '공개 시기 조율은 추가금 없이 가능해요', price: 50000 },
      { name: '수정 횟수 추가 (1회)', price: 10000 },
    ],
  },
]

/** hidden: 일단 안 보이게 (지우면 다시 나옴) */
export const optionGroups: OptionGroup[] = allOptionGroups.filter((g) => !g.hidden)

export const HAIR_COLOR_STYLES = ['투톤 · 브릿지 · 그라데이션 (색상 1개)']

export const reviewGifts = [
  '미정',
  '특수 표정 1개',
  '투톤 · 브릿지 · 그라데이션 1개',
  '상품에 없는 색상 변경 2개',
  '전용 헤어 또는 의상 1개 뚜따',
] as const

/** 데뷔세트 · 개인작에 기본 포함된 옵션. 개인작 아바타에 이미 들어간 옵션은 작품마다 따로(works.ts includedOptions) */
export function setInclusion(name: string, kind: string): string {
  if (kind !== 'debut' && kind !== 'personal') return ''
  if (name === '뽀잉눈' || name === '실시간 그림자' || name === '페이크 쉐도우') return '포함'
  if (kind === 'personal' && name === '반응형 눈웃음') return '포함'
  return ''
}

/** 옵션 이름으로 가격 찾기 */
export function optionPrice(name: string): number {
  for (const g of optionGroups) for (const r of g.rows) if (r.name === name) return r.price
  return 0
}

/** 옵션 이름 → 작업물(연출 예시) id. 그 id의 작업물이 works에 올라가야 '예시 보기'가 뜸 */
export function exampleWorkId(name: string): string | null {
  const map: Record<string, string> = {
    'MagicaCloth2 첫 세팅': 'magica',
    뽀잉눈: 'eye-jiggle',
    '헤어 스텐실 (헤어 1개)': 'hair-stencil',
    '실시간 그림자': 'realtime-shadow',
    '페이크 쉐도우': 'shadow',
    '반응형 눈웃음': 'eye-smile',
    '동물 귀 페이셜 연동': 'ear-pendulum',
    '투톤 · 브릿지 · 그라데이션 (색상 1개)': 'haircolor',
    '특수 표정 (1개)': 'special-expression',
    'PotaToon 변환': 'potatoon',
    AFK: 'afk',
    '이모션 팝': 'emotion-pop',
  }
  return map[name] ?? null
}

export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

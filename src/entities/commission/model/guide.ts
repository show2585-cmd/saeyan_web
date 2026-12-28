/**
 * 진행 안내 문구 (기존 사이트 '진행 안내' 탭 내용)
 * 아이콘은 화면에서 붙이고, 여기에는 문구만 둡니다.
 */

export const processSteps = [
  { key: 'inquiry', title: '문의 · 결제', desc: 'BOOTH 상품 링크, 참고 이미지 전달 → 작업 범위, 금액, 일정 확정' },
  { key: 'purchase', title: '구매 확인', desc: '베이스 아바타 구매 내역 확인' },
  { key: 'sculpt', title: '성형', desc: '컨펌', revisions: 3 },
  { key: 'facial', title: '페이셜', desc: 'ARKit 52 · 컨펌', revisions: 3 },
  { key: 'dress', title: '뚜따 · 텍스쳐', desc: '헤어와 의상 적용 → 컨펌' },
  { key: 'physics', title: '물리 · 옵션', desc: '세팅 → 컨펌' },
  { key: 'delivery', title: '파일 전달', desc: '헤어와 의상 구매 내역 확인 후 최종 파일 전달' },
] as const

export type ProcessStepKey = (typeof processSteps)[number]['key']

export const workPeriods = [
  { order: '성형만', period: '1~3일' },
  { order: '페이셜만', period: '3~5일' },
  { order: '데뷔세트', period: '구성에 따라 최대 8일' },
]

export const workPeriodNotes = [
  '실제 작업일만 센 기간이에요.',
  '컨펌 대기, 주말과 공휴일, 휴무일은 빠져요.',
  '파츠를 추가하거나 의상 구조가 복잡하면 작업 기간이 달라질 수 있어요.',
]

export const refundRules = [
  { stage: '작업 시작 전', refund: '100%' },
  { stage: '성형 작업 중 (성형 확정 전)', refund: '60%' },
  { stage: '성형 확정 후 ~ 페이셜 시작 전', refund: '50%' },
  { stage: '페이셜 작업 중 (컨펌 전)', refund: '20%' },
  { stage: '페이셜 컨펌 후', refund: '불가' },
  { stage: '개인작 최종 파일 전달 후', refund: '불가' },
]

export const refundNotes = [
  '성형만, 페이셜만 주문도 해당 작업을 시작한 시점부터 같은 기준이에요.',
  '연락을 요청드린 뒤 7일 이상 답이 없으면 거래를 취소하고, 진행한 만큼의 대금을 청구할 수 있어요.',
]

export const environment = [
  { key: 'programs', term: '지원 프로그램', desc: 'VSF, Meligo, Warudo, VRChat' },
  { key: 'chat', term: '소통', desc: '디스코드로 컨펌 진행' },
  { key: 'shader', term: '쉐이더', desc: 'lilToon · PotaToon 변환 가능 (Meligo) · 와루도 Pro는 문의 · NiloToon 작업 불가' },
  { key: 'physics', term: '물리', desc: 'SpringBone 기본 포함, MagicaCloth2는 추가 옵션' },
  {
    key: 'facial',
    term: '페이셜',
    desc: 'Face ID 아이폰 또는 아이패드 권장 (VSF, Warudo: iFacialMocap / Meligo: Meligo Facial 앱)',
  },
  {
    key: 'files',
    term: '전달 파일',
    desc: 'VSF, Meligo, Warudo는 각 프로그램 전용 파일 (직접 수정 불가). VRC는 VRChat 업로드, 단독 작업은 FBX',
  },
  { key: 'filename', term: '파일 이름', desc: '의뢰인 영문 활동명' },
  { key: 'archive', term: '보관 기간', desc: '최종 전달 후 3개월 (이후 삭제)' },
] as const

export type EnvironmentKey = (typeof environment)[number]['key']

export const requestTips = {
  intro: '두루뭉술한 요청은 생각하신 모습과 다르게 나오기 쉬워요. 어디를 어떻게 바꾸고 싶은지 알려 주세요.',
  groups: [
    {
      title: '성형',
      bad: ['귀엽게 해 주세요', '인상을 좀 바꿔 주세요'],
      good: ['눈 사이를 더 좁혀 주세요', '턱을 더 각지게 해 주세요', '턱끝을 둥글게 해 주세요'],
      tip: '참고 이미지가 있으면 더 좋아요',
    },
    {
      title: '페이셜',
      bad: ['표정이 좀 어색해요', '더 자연스럽게'],
      good: [
        '볼을 부풀릴 때 너무 빵빵하지 않게 해 주세요',
        '입꼬리를 더 뾰족하게 해 주세요',
        '윗입술 3자 모양이 유지되게 해 주세요',
      ],
    },
  ],
  outro:
    '수정 요청은 한 번에 모아서 보내 주세요. 모아서 보내 주신 요청이 수정 1회로 계산돼요. 영상이나 캡처를 함께 보내 주시면 더 정확하게 반영할 수 있어요.',
}

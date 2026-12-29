/**
 * 사이트 안내 도우미의 답 찾기 (AI · 서버 없음).
 * 질문 낱말을 사이트 데이터(가격 · 옵션 · 용어 · Q&A · 진행 안내 · 보유 상품)와 맞춰 보고 가장 맞는 안내를 돌려줌.
 * 데이터 파일을 그대로 읽으므로 가격이나 문구를 고치면 답도 같이 바뀜.
 * 잘 못 찾는 질문이 있으면 아래 synonyms · extraKeys에 낱말을 더하면 됨.
 */
import { boothItems, boothTabs, type BoothItem, type BoothTab } from '@/entities/booth-item'
import {
  environment,
  exampleWorkId,
  HAIR_COLOR_STYLES,
  faqs,
  glossary,
  groupTerm,
  optionGroups,
  optionTerm,
  personalNotes,
  processSteps,
  programFeatures,
  refundNotes,
  refundRules,
  requestTips,
  reviewGifts,
  setIncludes,
  setNotes,
  sets,
  singleTypes,
  won,
  workPeriodNotes,
  workPeriods,
  type GlossaryTerm,
} from '@/entities/commission'
import { findExample, works } from '@/entities/work'
import { routePaths } from '@/shared/config'

export interface Reply {
  text: string
  /** '예시 보기' 버튼으로 열 작업물 */
  example?: string
  /** 사이트 안 페이지로 가는 버튼 */
  link?: { to: string; label: string }
  /** 함께 찾은 다른 안내 (누르면 그 제목으로 다시 물어봄) */
  related?: string[]
  /** 찾지 못함 */
  miss?: boolean
}

interface Entry extends Omit<Reply, 'related' | 'miss'> {
  title: string
  keys: string[]
  /** 넓은 주제(가격 전체 등)는 낮게: 구체적인 안내가 먼저 걸리게 */
  weight?: number
}

/** 띄어쓰기 · 문장부호를 빼고 소문자로 (질문과 낱말을 같은 모양으로 맞춤) */
const norm = (s: string) => s.toLowerCase().replace(/[^0-9a-z가-힣]/g, '')
const bullet = (xs: readonly string[]) => xs.map((x) => `- ${x}`).join('\n')
const PRICE_NOTE = '\n\n예상 금액이며 최종 금액은 상담 후 확정돼요.'
const hasWork = (id: string | null) => (id && findExample(id) ? id : undefined)

/** 용어마다 사람들이 흔히 쓸 만한 다른 말 */
const synonyms: Partial<Record<GlossaryTerm, string[]>> = {
  '반응형 눈웃음': ['눈웃음', '웃을때', '웃으면', '웃는눈'],
  뽀잉눈: ['눈동자흔들', '눈이흔들', '눈동자가흔들', '통통'],
  '동물 귀 페이셜 연동': ['동물귀', '귀가움직', '고양이귀', '여우귀', '토끼귀'],
  MagicaCloth2: ['마기카', '매지카', '천물리', '치마물리', '고급물리'],
  콜라이더: ['뚫고', '뚫림'],
  '헤어 스텐실': ['스텐실', '앞머리', '눈썹비침', '비쳐'],
  '가슴 물리': ['가슴'],
  AFK: ['자리비움', '잠드는', '잠자는'],
  '이모션 팝': ['이모션', '하트효과', '만화효과'],
  '특수 표정': ['특수표정', '하트눈', '반짝눈', '눈물'],
  PotaToon: ['포타툰'],
  'VRC 변환': ['vrc', 'vrchat', '브이알챗', '브알챗', '브챗'],
  PhysBone: ['피직스본'],
  'MMD 표정': ['mmd', '춤월드'],
  '포트폴리오 비공개': ['비공개', '공개안'],
  브릿지: ['브리지'],
  그라데이션: ['그라데', '그러데이션'],
  투톤: ['안쪽색', '이너컬러'],
  뚜따: ['헤어적용', '의상적용', '옷입히', '옷갈아', '헤어바꾸', '의상바꾸'],
  '바디 교체': ['몸교체', '몸바꾸', '바디바꾸'],
  옷장: ['켜고끄', '토글', '옷장리모컨'],
  '실시간 그림자': ['실시간', '그림자'],
  '페이크 쉐도우': ['페이크', '쉐도우', '섀도우'],
  '유니티 패키지': ['유니티', 'unity'],
  '전용 · 비전용': ['비전용'],
  'BOOTH 선물하기': ['선물하기', '선물'],
  '후기 이벤트': ['후기', '리뷰'],
  SpringBone: ['스프링본', '기본물리'],
  성형: ['얼굴다듬', '얼굴수정', '블렌더'],
  페이셜: ['표정', 'arkit', '52'],
  프로그램: ['방송프로그램'],
}

/** 구성 안내(planEntries)가 따로 있는 용어는 빼서 같은 안내가 두 번 걸리지 않게 */
const planTerms: GlossaryTerm[] = ['데뷔세트', '개인작', '단독 작업']

function termEntries(): Entry[] {
  return (Object.keys(glossary) as GlossaryTerm[]).filter((t) => !planTerms.includes(t)).map((term) => {
    // 이 용어에 해당하는 옵션 가격 (옵션 이름이 이 용어를 가리키거나, 옵션 묶음 제목이 이 용어)
    const rows = optionGroups.flatMap((g) =>
      g.rows.map((r) => ({ ...r, soon: g.soon })).filter(
        (r) =>
          optionTerm(r.name) === term ||
          groupTerm(g.title) === term ||
          (HAIR_COLOR_STYLES.includes(r.name) && ['투톤', '브릿지', '그라데이션'].includes(term)),
      ),
    )
    const prices = rows.length ? `\n\n${bullet(rows.map((r) => `${r.name}: ${r.soon ? '준비중' : won(r.price)}`))}` : ''
    const extra =
      term === '후기 이벤트' ? `\n\n받을 수 있는 선물:\n${bullet(reviewGifts.filter((g) => g !== '미정'))}` : ''
    const example = rows.map((r) => hasWork(exampleWorkId(r.name))).find(Boolean)
    return {
      title: term,
      keys: [term, ...term.split(/\s*[/·]\s*/), ...(synonyms[term] ?? [])],
      text: `${term}: ${glossary[term]}${prices}${extra}${prices ? PRICE_NOTE : ''}`,
      example,
      link: rows.length ? { to: routePaths.guide, label: '구성과 가격 보기' } : undefined,
    }
  })
}

/** 용어 설명이 없는 옵션은 따로 */
function optionEntries(): Entry[] {
  const covered = new Set<string>()
  optionGroups.forEach((g) =>
    g.rows.forEach((r) => {
      if (optionTerm(r.name) || groupTerm(g.title)) covered.add(r.name)
    }),
  )
  return optionGroups.flatMap((g) =>
    g.rows
      .filter((r) => !covered.has(r.name))
      .map((r) => {
        const core = r.name.replace(/\(.*?\)/g, '').trim()
        return {
          title: core,
          keys: [core],
          text: `${r.name}: ${g.soon ? '준비중' : won(r.price)}${r.desc ? `\n${r.desc}` : ''}${PRICE_NOTE}`,
          example: hasWork(exampleWorkId(r.name)),
          link: { to: routePaths.guide, label: '구성과 가격 보기' },
        }
      }),
  )
}

const priceLine = (k: keyof typeof sets) => sets[k].list.map((p) => `${p.name} ${won(p.price)}`).join(' / ')

function planEntries(): Entry[] {
  const personal = works.filter((w) => w.kind === 'personal')
  return [
    {
      title: '데뷔세트',
      keys: ['데뷔세트', '데뷔', '기본구성', '세트'],
      text: `데뷔세트: ${glossary.데뷔세트}\n\n${priceLine('debut')}\n\n구성:\n${bullet([...setIncludes, ...setNotes])}${PRICE_NOTE}`,
      link: { to: `${routePaths.guide}#plan-debut`, label: '데뷔세트 구성 보기' },
    },
    {
      title: '개인작',
      keys: ['개인작', '완성된아바타', '완성아바타', '1인한정', ...personal.map((w) => w.title)],
      text:
        `개인작: ${glossary.개인작}\n\n${priceLine('personal')}\n\n${bullet(personalNotes)}` +
        (personal.length
          ? `\n\n지금 올라온 개인작:\n${bullet(personal.map((w) => `${w.title} (베이스 ${w.base ?? '-'}) · ${w.status === 'sold' ? '판매 완료' : '판매 중'}`))}`
          : '') +
        PRICE_NOTE,
      link: { to: routePaths.works, label: '개인작 보기' },
    },
    {
      title: '단독 작업',
      keys: ['단독작업', '단독', '성형만', '페이셜만', 'fbx', '따로맡', '일부만'],
      text: `단독 작업: ${glossary['단독 작업']}\n\n${bullet(singleTypes.map((s) => `${s.label}: ${won(s.price)} (${s.desc})`))}${PRICE_NOTE}`,
      link: { to: `${routePaths.guide}#plan-single`, label: '단독 작업 보기' },
    },
    {
      title: '프로그램별 차이',
      keys: ['vsf', 'vseeface', 'meligo', '메리고', '멜리고', 'warudo', '와루도', '프로그램', '차이'],
      text: `지원 프로그램별 차이예요.\n\n${bullet(Object.entries(programFeatures).map(([n, f]) => `${n}: ${[f.physics, f.shadow, f.extra, f.file].filter(Boolean).join(', ')}`))}\n\n데뷔세트 가격: ${priceLine('debut')}${PRICE_NOTE}`,
      link: { to: routePaths.guide, label: '구성과 가격 보기' },
    },
    {
      title: '가격 안내',
      keys: ['가격', '얼마', '비용', '금액', '가격표', '견적'],
      weight: 0.4,
      text: `기본 가격이에요.\n\n${bullet([
        `데뷔세트: ${priceLine('debut')}`,
        `개인작: ${priceLine('personal')}`,
        ...singleTypes.map((s) => `${s.label}: ${won(s.price)}`),
      ])}\n\n추가 옵션은 옵션 이름으로 물어보시거나 문의 페이지 견적 양식에서 금액을 바로 확인할 수 있어요.${PRICE_NOTE}`,
      link: { to: routePaths.contact, label: '견적 내 보기' },
    },
  ]
}

function guideEntries(): Entry[] {
  const env = (key: (typeof environment)[number]['key']) => environment.find((e) => e.key === key)!
  const envEntry = (key: (typeof environment)[number]['key'], keys: string[]): Entry => {
    const e = env(key)
    return { title: e.term, keys: [e.term, ...keys], text: `${e.term}: ${e.desc}`, link: { to: routePaths.guide, label: '안내 보기' } }
  }
  return [
    {
      title: '진행 과정',
      keys: ['진행과정', '진행', '과정', '순서', '절차', '컨펌'],
      text: `진행 과정이에요. 각 단계는 최종 컨펌 후 다음 단계로 넘어가요.\n\n${processSteps
        .map((s, i) => `${i + 1}. ${s.title}: ${s.desc}${'revisions' in s ? ` (수정 ${s.revisions}회)` : ''}`)
        .join('\n')}`,
      link: { to: routePaths.guide, label: '진행 과정 보기' },
    },
    {
      title: '작업 기간',
      keys: ['작업기간', '기간', '며칠', '얼마나걸', '언제끝', '작업일', '마감', '빨리'],
      text: `작업 기간이에요.\n\n${bullet(workPeriods.map((p) => `${p.order}: ${p.period}`))}\n\n${bullet(workPeriodNotes)}\n\n원하시는 완료일은 문의할 때 적어 주시면 상담에서 맞춰 봐요.`,
      link: { to: routePaths.guide, label: '안내 보기' },
    },
    {
      title: '환불 기준',
      keys: ['환불', '취소', '돌려받'],
      text: `환불 기준이에요.\n\n${bullet(refundRules.map((r) => `${r.stage}: ${r.refund}`))}\n\n${bullet(refundNotes)}`,
      link: { to: routePaths.guide, label: '정책 보기' },
    },
    {
      title: '수정 요청 방법',
      keys: ['수정요청', '요청방법', '어떻게요청', '요청팁'],
      text: `${requestTips.intro}\n\n${requestTips.groups
        .map((g) => `${g.title}\n- 이렇게 말고: ${g.bad.join(', ')}\n- 이렇게: ${g.good.join(', ')}`)
        .join('\n\n')}\n\n${requestTips.outro}`,
      link: { to: routePaths.guide, label: '안내 보기' },
    },
    envEntry('shader', ['쉐이더', '셰이더', 'liltoon', '릴툰']),
    envEntry('facial', ['아이폰', '아이패드', 'ifacialmocap', '트래킹', '기기']),
    envEntry('chat', ['디스코드', '소통', '연락']),
    envEntry('files', ['전달파일', '파일형식', '어떤파일']),
    envEntry('archive', ['보관', '백업', '재전달', '다시받']),
    envEntry('physics', ['흔들림', '물리']),
    {
      title: '문의 방법',
      keys: ['문의방법', '문의', '신청', '주문', '맡기', '의뢰', '결제'],
      weight: 0.6,
      text: '문의 페이지의 견적 양식을 작성하고 복사한 뒤 디스코드 채팅에 붙여 넣어 주세요. 작업 범위, 금액, 일정은 디스코드 상담에서 확정되고 그 뒤에 결제가 진행돼요.',
      link: { to: routePaths.contact, label: '문의하러 가기' },
    },
  ]
}

/** Q&A: 질문마다 흔히 쓸 만한 말 (뚜따는 용어 설명이 맡음) */
const extraKeys: Record<string, string[]> = {
  '페이셜이 영상과 똑같이 나오나요?': ['영상과똑같', '영상이랑똑같', '똑같이나', '실제랑', '다르게보'],
  '수정은 몇 번까지 가능한가요?': ['수정', '몇번', '수정횟수'],
  '헤어와 의상은 직접 구매해야 하나요?': ['직접구매', '구매해야', '구매비용', '상품구매', '사야'],
  '웹캠으로도 페이셜을 사용할 수 있나요?': ['웹캠', '캠으로', '아이폰없', 'faceid'],
}
function faqEntries(): Entry[] {
  return faqs
    .filter((f) => extraKeys[f.q])
    .map((f) => ({
      title: f.q,
      keys: [f.q, ...extraKeys[f.q]],
      text: f.a,
      link: f.owned ? { to: routePaths.owned, label: '보유 상품 보기' } : undefined,
    }))
}

const entries: Entry[] = [
  ...planEntries(),
  ...termEntries(),
  ...optionEntries(),
  ...guideEntries(),
  ...faqEntries(),
  {
    title: '보유 상품',
    keys: ['보유상품', '보유', '가지고있', '갖고있'],
    weight: 0.6,
    text: `새얀이 가진 상품은 ${boothItems.length}개예요. 이 목록에 있는 헤어 · 의상은 선물하기 없이 바로 작업할 수 있어요. 아바타 이름과 함께 물어보시면 (예: 마누카 헤어 있어요?) 대응 상품을 찾아 드려요.`,
    link: { to: routePaths.owned, label: '보유 상품 보기' },
  },
].map((e) => ({ ...e, keys: [...new Set(e.keys.map(norm).filter((k) => k.length >= 2))] }))

/** raw: 맞은 낱말 글자 수 (찾았는지 판단), s: 넓은 주제는 낮춘 점수 (순서 정하기) */
function scoreOf(e: Entry, q: string) {
  let raw = 0
  for (const k of e.keys) if (q.includes(k)) raw += k.length
  return { raw, s: raw * (e.weight ?? 1) }
}

/* ---------- 보유 상품 찾기 ---------- */

const avatarNames = [...new Set(boothItems.flatMap((b) => b.avatars))].sort((a, b) => b.length - a.length)
const tabWords: [BoothTab, string[]][] = [
  ['hair', ['헤어', '머리']],
  ['outfit', ['의상', '옷']],
  ['makeup', ['메이크업', '화장']],
  ['eye', ['눈텍스쳐', '눈동자텍스쳐']],
  ['avatar', ['아바타']],
]
const OWNED_INTENT = ['보유', '가지고', '갖고', '있어', '있나', '있으', '대응', '맞는', '되나', '돼요', '되는']

function ownedReply(q: string): { reply: Reply; score: number } | null {
  const avatar = avatarNames.find((a) => q.includes(norm(a)))
  const named = boothItems.filter((b) => {
    const n = norm(b.name)
    return n.length >= 4 && q.includes(n)
  })
  if (!avatar && !named.length) return null
  const intent = OWNED_INTENT.some((w) => q.includes(w))
  const link = { to: routePaths.owned, label: '보유 상품 보기' }

  if (named.length) {
    const b = named[0]
    const fits = b.allAvatars ? '모든 아바타' : b.avatars.length ? b.avatars.join(', ') : `${b.avatarCount}종 (목록은 상품 페이지)`
    return {
      score: 20,
      reply: { text: `네, '${b.name}' (${b.shop})은 새얀이 보유한 상품이에요. 선물하기 없이 바로 작업할 수 있어요.\n\n대응 아바타: ${fits}`, link },
    }
  }

  const tab = tabWords.find(([, ws]) => ws.some((w) => q.includes(w)))?.[0]
  const fit = (b: BoothItem) => b.allAvatars || b.avatars.some((a) => a.startsWith(avatar!))
  const list = boothItems.filter((b) => fit(b) && (!tab || b.tabs.includes(tab)) && b.tabs.join() !== 'avatar')
  const tabLabel = tab ? boothTabs.find((t) => t.value === tab)?.label : '헤어 · 의상 등'
  const text = list.length
    ? `${avatar}에 대응하는 보유 상품(${tabLabel})은 ${list.length}개예요.\n\n${bullet(
        list.slice(0, 8).map((b) => `${b.name} (${b.shop})`),
      )}${list.length > 8 ? `\n…외 ${list.length - 8}개` : ''}\n\n보유 상품 페이지에서 아바타를 ${avatar}로 고르면 전부 볼 수 있어요. 목록에 없는 상품은 BOOTH 선물하기로 보내 주시면 돼요.`
    : `${avatar}에 대응하는 보유 상품(${tabLabel})은 아직 없어요. 원하시는 상품을 BOOTH 선물하기로 보내 주시면 작업할 수 있어요.`
  return { score: 8 + (intent ? 4 : 0) + (tab ? 3 : 0), reply: { text, link } }
}

/** 대화창 '자주 묻는 질문' 목록. 누르면 이 문장 그대로 물어봄 (아래 answer로 맞는 안내가 나오는지 확인한 것만) */
export const popularQuestions = [
  '데뷔세트에는 뭐가 들어가요?',
  '가격이 얼마예요?',
  '작업 기간은 얼마나 걸려요?',
  '진행 과정이 어떻게 돼요?',
  '수정은 몇 번까지 되나요?',
  '환불 기준이 궁금해요',
  'VSF, Meligo, Warudo 차이가 뭐예요?',
  '헤어와 의상은 직접 구매해야 하나요?',
  '보유 상품은 어떻게 확인해요?',
  '웹캠으로도 쓸 수 있나요?',
  '후기 이벤트가 뭐예요?',
  '문의는 어떻게 하나요?',
]

/* ---------- 답 고르기 ---------- */

export const missText =
  '사이트 안내에서 맞는 내용을 찾지 못했어요. 낱말을 바꿔 다시 물어보시거나, 디스코드로 문의해 주시면 새얀이 직접 답해 드려요.'

export function answer(question: string): Reply {
  const q = norm(question)
  const ranked = entries
    .map((e) => ({ e, ...scoreOf(e, q) }))
    .filter((x) => x.raw >= 2)
    .sort((a, b) => b.s - a.s)
  const owned = ownedReply(q)
  const top = ranked[0]

  if (owned && (!top || owned.score >= top.s)) {
    return { ...owned.reply, related: ranked.slice(0, 2).map((x) => x.e.title) }
  }
  if (!top) return { text: missText, miss: true, link: { to: routePaths.contact, label: '문의하러 가기' } }

  const related = ranked
    .slice(1)
    .filter((x) => x.s >= top.s * 0.5 && x.e.title !== top.e.title)
    .slice(0, 3)
    .map((x) => x.e.title)
  const { text, example, link } = top.e
  return { text, example, link, related }
}

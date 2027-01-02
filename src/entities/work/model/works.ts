import { queryClient } from '@/shared/api'

import { workOutfitsQuery, workStatusQuery } from '../api/queries'
import { savedWorkOutfits } from './outfits-saved'
import { savedWorkStatus } from './status-saved'
import type { Work, WorkStatus } from './types'

/** DB에서 받은 판매 상태. 못 받았으면 빌드할 때 저장해 둔 값(status-saved.ts) */
const statuses: Record<string, WorkStatus> = queryClient.getQueryData(workStatusQuery.queryKey) ?? savedWorkStatus
/** 개인작 예시 구성도 같은 방식 (예비 값: outfits-saved.ts) */
const outfits = queryClient.getQueryData(workOutfitsQuery.queryKey) ?? savedWorkOutfits

/** 작업물 목록. 새 작업은 배열에 추가하면 됩니다. 앞에 있을수록 먼저 보여요. 개인작 판매 상태는 DB의 work_status 표에 추가 */
const list: Work[] = [
  {
    id: 'manuka-a',
    title: 'SY-01',
    kind: 'personal',
    base: '마누카',
    baseUrl: 'https://booth.pm/ko/items/5058077',
    cover: '/manuka-a-card.webp',
    preview: '/manuka-a-preview.mp4',
    previewClass: 'translate-x-[5.5%]', // 영상 속 인물이 왼쪽으로 치우쳐 있어 가운데로
    heroStills: ['facial', '1', '3', '2'].map((n) => `/manuka-a-${n}.webp`),
    heroScale: 0.89,
    alpha: true,
    transparent: true,
    images: [
      { src: '/manuka-a-facial.webp', video: '/manuka-a-facial.mp4', caption: '페이셜 영상' },
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ src: `/manuka-a-${n}.webp`, caption: `이미지 ${n}` })),
    ],
    description:
      '1인 한정 · 성형 · 페이셜 완료 · 헤어 · 의상 변경 가능',
  },
  {
    id: 'miltina-a',
    title: 'SY-02',
    kind: 'personal',
    base: '밀티나',
    baseUrl: 'https://booth.pm/ko/items/6538026',
    cover: '/miltina-a-card.webp',
    preview: '/miltina-a-preview.mp4',
    heroStills: ['facial', '1', '3', '5'].map((n) => `/miltina-a-${n}.webp`),
    heroShift: -2.5,
    heroDrop: 7,
    alpha: true,
    transparent: true,
    images: [
      { src: '/miltina-a-facial.webp', video: '/miltina-a-facial.mp4', caption: '페이셜 영상' },
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ src: `/miltina-a-${n}.webp`, caption: `이미지 ${n}` })),
    ],
    description:
      '1인 한정 · 성형 · 페이셜 완료 · 헤어 · 의상 변경 가능',
  },
  {
    id: 'magica',
    title: 'MagicaCloth2',
    kind: 'example',
    category: '물리',
    cover: '/magica-card.webp',
    coverFit: 'contain',
    preview: '/magica-preview.mp4',
    alpha: true,
    transparent: true,
    images: ['kimono', 'cape', 'skirt', 'coat'].map((name, i) => ({
      src: `/magica-${name}.webp`,
      video: `/magica-${name}.mp4`,
      caption: `${i + 1}`,
    })),
    description: '치마와 머리카락이 움직임을 따라 천처럼 흔들려요. Meligo와 Warudo에서 쓸 수 있어요.',
  },
  {
    id: 'hair-stencil',
    title: '헤어 스텐실',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/stencil-card.webp',
    alpha: true,
    transparent: true,
    preview: '/stencil-preview.mp4',
    images: [{ src: '/stencil.webp', video: '/stencil.mp4', maxWidth: 540 }],
    description: '눈썹과 눈이 앞머리 너머로 비쳐 보여요.',
  },
  {
    id: 'eye-jiggle',
    title: '뽀잉눈',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/eye-jiggle-thumb.webp',
    preview: '/eye-jiggle-preview.mp4',
    images: [{ src: '/eye-jiggle.webp', video: '/eye-jiggle.mp4' }],
    description: '고개를 움직이면 눈동자가 통통 튀듯 흔들려요.',
  },
  {
    id: 'eye-smile',
    title: '반응형 눈웃음',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/eye-smile-card.webp',
    preview: '/eye-smile-preview.mp4',
    images: [{ src: '/eye-smile.webp', video: '/eye-smile.mp4' }],
    description: '웃으면 웃는 눈으로 전환돼요.',
  },
  {
    id: 'ear-pendulum',
    title: '동물 귀 페이셜 연동 (말랑 버전)',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/ear-pendulum-card.webp',
    coverFit: 'bottom',
    alpha: true,
    transparent: true,
    preview: '/ear-pendulum-preview.mp4',
    images: [{ src: '/ear-pendulum.webp', video: '/ear-pendulum.mp4' }],
    description: '표정에 맞춰 동물 귀가 함께 움직여요. 예시는 말랑 버전이에요.',
  },
  {
    id: 'realtime-shadow',
    title: '실시간 그림자 (VSF)',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/realtime-shadow-card.webp',
    alpha: true,
    transparent: true,
    preview: '/realtime-shadow-preview.mp4',
    images: [{ src: '/realtime-shadow.webp', video: '/realtime-shadow.mp4', maxWidth: 540 }],
    description: 'VSF에서 조명 색을 바꾸면 그림자 색도 함께 바뀌어요.',
  },
  {
    id: 'shadow',
    title: '페이크 쉐도우 (Warudo · Meligo)',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/fake-shadow.webp',
    coverFit: 'contain',
    transparent: true,
    images: [{ src: '/fake-shadow.webp', maxWidth: 567 }],
    description: '앞머리와 머리카락 아래에 그림자를 넣어 입체감을 살려요.',
  },
  {
    id: 'flow-tear',
    title: '흐르는 눈물',
    kind: 'example',
    category: '외형 · 연출',
    cover: '/flow-tear-card.webp',
    alpha: true,
    transparent: true,
    preview: '/flow-tear-preview.mp4',
    images: [{ src: '/flow-tear.webp', video: '/flow-tear.mp4' }],
    description: '자체제작 3D 흐르는 눈물',
  },
  {
    id: 'special-expression',
    title: '특수 표정',
    kind: 'example',
    category: '표정',
    cover: '/special-expression.webp',
    coverFit: 'contain',
    transparent: true,
    images: [{ src: '/special-expression.webp' }],
    description: '하트 · 반짝 · 빙글 눈처럼 단축키로 켜는 표정이에요.',
  },
  {
    id: 'twotone',
    title: '투톤 헤어',
    kind: 'example',
    category: '텍스쳐',
    cover: '/twotone-front.webp',
    coverFit: 'contain',
    transparent: true,
    images: [
      { src: '/twotone-front.webp' },
    ],
    description: '머리카락 안쪽과 바깥쪽을 서로 다른 색으로 나눠요.',
  },
  {
    id: 'bridge',
    title: '브릿지',
    kind: 'example',
    category: '텍스쳐',
    cover: '/bridge-front.webp',
    coverFit: 'contain',
    transparent: true,
    images: [
      { src: '/bridge-front.webp' },
    ],
    description: '원하는 머리 다발에만 색을 넣어요.',
  },
  {
    id: 'gradation',
    title: '그라데이션',
    kind: 'example',
    category: '텍스쳐',
    cover: '/gradation-front.webp',
    coverFit: 'contain',
    transparent: true,
    images: [
      { src: '/gradation-front.webp' },
    ],
    description: '머리끝으로 갈수록 색이 자연스럽게 바뀌어요.',
  },
]

export const works: Work[] = list.map((w) => ({
  ...w,
  status: statuses[w.id] ?? w.status,
  outfits: outfits.filter((o) => o.workId === w.id),
}))

/** 옵션 목록의 '예시 보기'에서만 여는 모아 보기 (작업물 목록에는 안 나옴) */
const colorCompare: Work = {
  id: 'haircolor',
  title: '투톤 · 브릿지 · 그라데이션',
  kind: 'example',
  cover: '/twotone-front.webp',
  images: [],
  compare: ['twotone', 'bridge', 'gradation'],
  description: '',
}

export const findExample = (id: string) => [colorCompare, ...works].find((w) => w.id === id)

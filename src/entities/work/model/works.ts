import type { Work } from './types'

/** 작업물 목록. 새 작업은 배열에 추가하면 됩니다. 앞에 있을수록 먼저 보여요. */
export const works: Work[] = [
  {
    id: 'manuka-a',
    title: '마누카 A',
    kind: 'personal',
    status: 'available',
    base: '마누카',
    cover: '/manuka-a-card.webp',
    preview: '/manuka-a-preview.mp4',
    images: [
      { src: '/manuka-a-1.webp', video: '/manuka-a-facial.mp4', caption: '페이셜 영상' },
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ src: `/manuka-a-${n}.webp`, caption: `이미지 ${n}` })),
    ],
    description:
      '성형과 페이셜을 마친 개인작이에요. 한 분께만 판매하고, 헤어와 의상은 원하시는 걸로 입혀 드려요.',
  },
  {
    id: 'magica',
    title: 'MagicaCloth2 물리',
    kind: 'example',
    cover: '/magica-card.webp',
    preview: '/magica-preview.mp4',
    images: [
      { src: '/magica-spin.webp', video: '/magica-spin.mp4', caption: '회전' },
      { src: '/magica-walk.webp', video: '/magica-walk.mp4', caption: '걷기' },
      { src: '/magica-hair.webp', video: '/magica-hair.mp4', caption: '머리카락' },
    ],
    description: '치마와 머리카락이 움직임을 따라 천처럼 흔들려요. Meligo와 Warudo에서 쓸 수 있어요.',
  },
  {
    id: 'eye-jiggle',
    title: '뽀잉눈',
    kind: 'example',
    cover: '/eye-jiggle-thumb.webp',
    preview: '/eye-jiggle-preview.mp4',
    images: [{ src: '/eye-jiggle.webp', video: '/eye-jiggle.mp4' }],
    description: '고개를 움직이면 눈동자가 통통 튀듯 흔들려요.',
  },
  {
    id: 'eye-smile',
    title: '반응형 눈웃음',
    kind: 'example',
    cover: '/eye-smile-card.webp',
    preview: '/eye-smile-preview.mp4',
    images: [{ src: '/eye-smile.webp', video: '/eye-smile.mp4' }],
    description: '웃으면 눈 모양이 반달로 바뀌어요.',
  },
  {
    id: 'ear-pendulum',
    title: '동물 귀 페이셜 연동',
    kind: 'example',
    cover: '/ear-pendulum-card.webp',
    preview: '/ear-pendulum-preview.mp4',
    coverFit: 'contain',
    images: [{ src: '/ear-pendulum.webp', video: '/ear-pendulum.mp4' }],
    description: '표정에 맞춰 동물 귀가 함께 움직여요.',
  },
  {
    id: 'twotone',
    title: '투톤 헤어',
    kind: 'example',
    cover: '/twotone-front.webp',
    coverFit: 'contain',
    images: [
      { src: '/twotone-front.webp', caption: '앞' },
      { src: '/twotone-back.webp', caption: '뒤' },
    ],
    description: '머리카락 안쪽과 바깥쪽을 서로 다른 색으로 나눠요.',
  },
  {
    id: 'bridge',
    title: '브릿지',
    kind: 'example',
    cover: '/bridge-front.webp',
    coverFit: 'contain',
    images: [
      { src: '/bridge-front.webp', caption: '앞' },
      { src: '/bridge-back.webp', caption: '뒤' },
    ],
    description: '원하는 머리 다발에만 색을 넣어요.',
  },
  {
    id: 'gradation',
    title: '그라데이션',
    kind: 'example',
    cover: '/gradation-front.webp',
    coverFit: 'contain',
    images: [
      { src: '/gradation-front.webp', caption: '앞' },
      { src: '/gradation-back.webp', caption: '뒤' },
      { src: '/colormatch-back.webp', caption: '원하는 색에 맞춘 예' },
    ],
    description: '머리끝으로 갈수록 색이 자연스럽게 바뀌어요. 원하는 색에 맞춰 조정할 수 있어요.',
  },
]

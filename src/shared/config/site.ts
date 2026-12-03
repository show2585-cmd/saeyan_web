/**
 * 작가 정보. 사이트 곳곳에 쓰이는 문구는 여기만 고치면 됩니다.
 */
export const site = {
  name: '새얀',
  nameEn: 'SAEYAN',
  tagline: '블렌더로 버튜버 아바타의 얼굴과 표정을 만듭니다.',
  intro:
    'BOOTH 아바타를 바탕으로 얼굴을 다시 다듬고, ARKit 52 페이셜로 표정을 살립니다. 방송 화면에서 오래 봐도 어색하지 않은 얼굴을 목표로 작업해요.',
  profileImage: '/profile.jpg',
  heroImage: '/manuka-a-card.webp',
  /** 첫 화면 액자에서 반복 재생할 영상 (heroImage가 첫 장면) */
  heroVideo: '/manuka-a-preview.mp4',
  replyHours: '오전 10시부터 오후 11시까지, 24시간 안에 답변해요',
  programs: ['VSF', 'Meligo', 'Warudo', 'VRChat'],
  links: {
    /**
     * 아트머그 작가 페이지 주소. 아직 등록 전이면 null로 두세요.
     * null이면 아트머그 링크를 누를 때 "Coming soon" 토스트만 뜹니다.
     */
    artmug: null as string | null,
    booth: 'https://booth.pm',
  },
} as const

/**
 * 작가 정보. 사이트 곳곳에 쓰이는 문구는 여기만 고치면 됩니다.
 */
export const site = {
  name: '새얀',
  nameEn: 'SAEYAN',
  tagline: '새얀 작업실',
  intro:
    '오래 봐도 마음에 드는 얼굴이 되도록 함께 맞춰 가요.',
  profileImage: '/profile.jpg',
  replyHours: '편하게 문의 주세요. 답이 없으면 자는 중이에요.',
  programs: ['VSF', 'Meligo', 'Warudo'],
  /** 메인 첫 화면 접수 상태 배지. 쉬는 동안은 open을 false로 (문구도 바꿀 수 있어요) */
  commission: {
    open: true,
    openLabel: '커미션 접수 중',
    closedLabel: '잠시 접수 쉬는 중',
  },
  links: {
    /**
     * 아트머그 작가 페이지 주소. 아직 등록 전이면 null로 두세요.
     * null이면 아트머그 링크를 누를 때 "Coming soon" 토스트만 뜹니다.
     */
    artmug: null as string | null,
    booth: 'https://booth.pm',
    /** 바깥 채널. 주소가 아직 없으면 null — 누르면 "준비 중" 토스트만 떠요 */
    x: 'https://x.com/heysaeyan' as string | null,
    discord: 'https://discord.com/users/1558850714237673586' as string | null,
    crepe: null as string | null,
    postype: null as string | null,
    connex: null as string | null,
  },
} as const

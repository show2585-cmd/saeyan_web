// 자동 생성 파일 — 직접 고치지 마세요. 원본: Supabase commission_* 표 (scripts/sync-db.mjs)
import type { PricingData } from './types'

export const savedPricing: PricingData = {
  openDiscount: 10000,
  reviewDiscount: 10000,
  sets: {
    debut: [
      { name: 'VSF', price: 200000 },
      { name: 'Meligo', price: 220000 },
      { name: 'Warudo', price: 240000 },
    ],
    personal: [
      { name: 'VSF', price: 250000 },
      { name: 'Meligo', price: 270000 },
      { name: 'Warudo', price: 290000 },
    ],
  },
  singles: [
    { label: '성형만', work: '성형만 (FBX 전달)', desc: '블렌더 성형 · FBX 파일로 전달', price: 50000 },
    { label: '페이셜만', work: '페이셜만 (FBX 전달)', desc: 'ARKit 52 페이셜 · FBX 파일로 전달', price: 160000 },
    { label: '바디 교체', work: '바디 교체', desc: '피부 텍스처 맞춤 포함\n새얀 미보유 바디는 BOOTH 선물하기', price: 30000 },
  ],
  groups: [
    {
      title: '뚜따 (헤어 · 의상 등)',
      rows: [
        { name: '전용 헤어 · 의상 (1개)', price: 10000 },
        { name: '비전용 헤어 (1개)', price: 15000 },
        { name: '비전용 의상 (1개)', desc: '체형에 맞춰 수정 · 복잡한 의상은 상담 후 조정', price: 30000 },
        { name: '바디 교체', desc: '피부 텍스처 맞춤 포함\n새얀 미보유 바디는 BOOTH 선물하기', price: 30000 },
        { name: '동물 귀 · 꼬리 · 액세서리 (1개)', price: 5000 },
        { name: '가슴 물리 (아바타당 1개)', price: 5000 },
        { name: '옷장 리모컨', desc: '리모컨으로 옷 갈아입기 · 단축키 지원', price: 15000 },
      ],
    },
    {
      title: 'MagicaCloth2',
      rows: [
        { name: 'MagicaCloth2 첫 세팅', desc: 'SpringBone 대신 MagicaCloth2 사용 시 콜라이더 세팅 · 아바타당 1회', price: 30000 },
        { name: 'MagicaCloth2 헤어 (1개)', price: 15000 },
        { name: 'MagicaCloth2 의상 · 간단 (1개)', desc: '상의, 짧은 치마 등', price: 15000 },
        { name: 'MagicaCloth2 의상 · 복잡 (1개)', desc: '긴 치마, 코트, 여러 겹 프릴 등', price: 25000 },
        { name: 'MagicaCloth2 가슴 물리 (아바타당 1개)', desc: '일반 가슴 물리 대신 적용', price: 10000 },
      ],
    },
    {
      title: 'PotaToon',
      soon: true,
      rows: [
        { name: 'PotaToon 변환', desc: 'Meligo 전용 · Warudo Pro는 문의', price: 0 },
      ],
    },
    {
      title: '외형 · 연출',
      rows: [
        { name: '헤어 스텐실 (헤어 1개)', desc: '앞머리 너머로 눈썹 · 눈 비침 · 강도 조절 가능', price: 15000 },
        { name: '뽀잉눈', price: 25000 },
        { name: '반응형 눈웃음', desc: '웃으면 웃는 눈으로 전환', price: 30000 },
        { name: '동물 귀 페이셜 연동', desc: '표정 따라 움직임 · 말랑한 정도 조절 가능', price: 20000 },
        { name: '실시간 그림자', desc: 'VSF 전용', price: 20000 },
        { name: '페이크 쉐도우', desc: 'Warudo · Meligo 전용', price: 20000 },
        { name: 'AFK', desc: '자리 비움 시 잠드는 모션 + Zzz 파티클 · Warudo 전용', price: 25000 },
        { name: '이모션 팝', desc: '표정에 맞춰 하트 · 땀 · 꽃 등 다양한 효과 · Warudo 전용', price: 10000 },
        { name: '흐르는 눈물', desc: '자체제작 3D 흐르는 눈물', price: 50000 },
      ],
    },
    {
      title: '표정',
      rows: [
        { name: '특수 표정 (1개)', desc: '베이스 아바타의 하트 · 반짝 · 빙글 · >< 등 토글\n모양은 베이스 아바타마다 다름', price: 3000 },
        { name: '추가 표정 (1개)', desc: '아와와 · 세모입 등 직접 만들어 토글로', price: 8000 },
        { name: '특수 표정 제작 (1개)', desc: '베이스 아바타에 없는 특수 표정', price: 15000 },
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
      title: 'VRC 추가',
      rows: [
        { name: 'VRC 변환', desc: 'VRC 입 · 눈 키 작업 · 옷장 연결\n전용 헤어 · 의상 각 1 포함 · PhysBone 물리 재세팅', price: 40000 },
        { name: 'VRChat MMD 표정 대응', desc: 'VRC 변환 추가 옵션\nMMD 기본 표정 28종 대응 · 조정 (눈 · 입 · 눈썹)\n성형한 얼굴에 맞춰 조정 · 특수 모프 미포함', price: 40000 },
        { name: '헤어 · 의상 추가 변환 (1개)', desc: '이미 뚜따한 파츠만 · 새 파츠는 뚜따 값만', price: 5000 },
        { name: '표정 프리셋 추가 (1개)', price: 3000 },
        { name: '업로드 파일 분리 (1개)', desc: '옷장은 파일당 최대 3벌 · 용량에 따라 분리 필요', price: 10000 },
      ],
    },
    {
      title: '기타',
      rows: [
        { name: '포트폴리오 비공개', desc: '공개 시기 조율은 무료', price: 50000 },
        { name: '수정 횟수 추가 (1회)', price: 10000 },
      ],
    },
  ],
}

import { site } from '@/shared/config'

const base = `${site.name} - 버추얼 3D 아바타 커미션`

/** 페이지별 브라우저 탭 제목. 이름이 없으면 기본 제목만 씀 */
export function PageTitle({ name }: { name?: string }) {
  return <title>{name ? `${name} | ${base}` : base}</title>
}

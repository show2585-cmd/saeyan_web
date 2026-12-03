import type { ComponentProps } from 'react'

import { site } from '@/shared/config'

import { toastComingSoon } from './sonner'

type ArtmugLinkProps = Omit<ComponentProps<'a'>, 'href' | 'target' | 'rel'>

/**
 * 아트머그 작가 페이지로 가는 링크.
 * site.links.artmug가 아직 없으면 이동하지 않고 "Coming soon" 토스트를 띄운다.
 * Button asChild 안에 넣어도 동작하도록 props를 그대로 <a>에 넘김.
 */
export function ArtmugLink({ onClick, ...props }: ArtmugLinkProps) {
  const url = site.links.artmug

  if (url) {
    return <a {...props} href={url} target="_blank" rel="noreferrer" onClick={onClick} />
  }

  return (
    <a
      {...props}
      href="#"
      onClick={(e) => {
        e.preventDefault()
        onClick?.(e)
        toastComingSoon()
      }}
    />
  )
}

import { useEffect, useRef } from 'react'

import { cn, useReducedMotion } from '@/shared/lib'

import { AlphaVideo } from './AlphaVideo'

interface LoopVideoProps {
  src: string
  poster: string
  className?: string
  /** 배경이 투명한 영상 */
  alpha?: boolean
}

/**
 * 소리 없이 반복 재생되는 짧은 영상.
 * - 화면에 보일 때만 재생하고, 벗어나면 멈춤
 * - '동작 줄이기' 설정이면 영상 대신 대표 이미지만 보여 줌
 */
export function LoopVideo({ src, poster, className, alpha }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.15 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [reduced])

  if (reduced) return <img src={poster} alt="" loading="lazy" className={className} />

  if (alpha) return <AlphaVideo src={src} poster={poster} play="visible" className={cn('pointer-events-none', className)} />

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden
      className={cn('pointer-events-none', className)}
    />
  )
}

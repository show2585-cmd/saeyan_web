import { useEffect, useRef, type CSSProperties } from 'react'

/** 사파리 · 아이폰은 투명 WebM을 못 써서, 위: 색 / 아래: 투명도로 붙인 MP4를 canvas에 합쳐 그림 */
const WEBKIT_ONLY =
  typeof navigator !== 'undefined' &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (/Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent)))

interface AlphaVideoProps {
  /** MP4 주소. 같은 이름의 .webm(투명)이 함께 있어야 함 */
  src: string
  poster: string
  className?: string
  label?: string
  /** visible: 화면에 보일 때만 · auto: 처음부터 바로 · off: 멈춤 · manual: 눌러야 재생 */
  play: 'visible' | 'auto' | 'off' | 'manual'
  controls?: boolean
}

/** 배경이 투명한 반복 영상 (소리 없음) */
export function AlphaVideo({ src, poster, className, label, play, controls }: AlphaVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const video = videoRef.current
    const target = WEBKIT_ONLY ? canvasRef.current : video
    if (!video || !target) return
    if (play === 'off') video.pause()
    if (play === 'auto') {
      video.currentTime = 0
      video.play().catch(() => {})
    }
    if (play !== 'visible') return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.15 },
    )
    io.observe(target)
    return () => io.disconnect()
  }, [play, src])

  useEffect(() => {
    const video = videoRef.current
    const view = canvasRef.current
    const pen = view?.getContext('2d')
    if (!WEBKIT_ONLY || !video || !view || !pen) return
    const draw = (source: CanvasImageSource, width: number, height: number) => {
      if (view.width !== width || view.height !== height) {
        view.width = width
        view.height = height
      }
      pen.clearRect(0, 0, width, height)
      pen.drawImage(source, 0, 0)
    }
    // 첫 장면이 오기 전에는 대표 이미지를 그려 둠
    let started = false
    const still = new Image()
    still.onload = () => {
      if (!started) draw(still, still.naturalWidth, still.naturalHeight)
    }
    still.src = poster
    const merge = createMerger(video)
    let last = -1
    let frame = 0
    const tick = () => {
      if (video.currentTime !== last) {
        const merged = merge.compose()
        if (merged) {
          started = true
          last = video.currentTime
          draw(merged, merged.width, merged.height)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      still.onload = null
      merge.dispose()
    }
  }, [src, poster])

  const shared = {
    ref: videoRef,
    muted: true,
    loop: true,
    playsInline: true,
    disablePictureInPicture: true,
    preload: play === 'visible' ? 'none' : 'metadata',
  } as const

  if (!WEBKIT_ONLY) {
    return (
      <video
        {...shared}
        src={src.replace(/\.mp4$/, '.webm')}
        poster={poster}
        controls={controls}
        controlsList="nodownload noremoteplayback"
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={className}
      />
    )
  }
  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }
  const hidden: CSSProperties = { position: 'absolute', width: 2, height: 2, opacity: 0, pointerEvents: 'none' }
  return (
    <>
      <video {...shared} src={src} style={hidden} aria-hidden />
      <canvas
        ref={canvasRef}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        onClick={controls ? toggle : undefined}
        className={className}
      />
    </>
  )
}

/** 위아래로 붙인 영상 한 장면을 투명한 그림 하나로 합침 */
function createMerger(video: HTMLVideoElement) {
  const canvas = document.createElement('canvas')
  let gl: WebGLRenderingContext | null = null
  return {
    compose() {
      if (video.readyState < 2 || !video.videoWidth) return null
      if (!gl) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight / 2
        const g = canvas.getContext('webgl', { preserveDrawingBuffer: true })
        if (!g) return null
        const shader = (type: number, source: string) => {
          const s = g.createShader(type)!
          g.shaderSource(s, source)
          g.compileShader(s)
          return s
        }
        const program = g.createProgram()!
        g.attachShader(
          program,
          shader(
            g.VERTEX_SHADER,
            'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
          ),
        )
        g.attachShader(
          program,
          shader(
            g.FRAGMENT_SHADER,
            'precision mediump float;uniform sampler2D t;varying vec2 u;void main(){float al=texture2D(t,vec2(u.x,u.y*.5+.5)).r;gl_FragColor=vec4(min(texture2D(t,vec2(u.x,u.y*.5)).rgb,vec3(al)),al);}',
          ),
        )
        g.linkProgram(program)
        g.useProgram(program)
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW)
        g.enableVertexAttribArray(0)
        g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
        g.bindTexture(g.TEXTURE_2D, g.createTexture())
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
        gl = g
      }
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
      } catch {
        return null
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      return canvas
    },
    dispose() {
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

import { site } from '@/shared/config/site'

/**
 * GA4 이벤트. index.html의 GTM이 불러온 GA4로 바로 보냄 (GTM에 태그를 따로 만들 필요 없음).
 * 이름 · 문의 내용처럼 손님이 직접 쓴 글은 보내지 않음.
 */
const GA4_ID = 'G-HG0EG14KMY'
const KEY = 'visit-from'

type Params = Record<string, string | number | boolean | undefined>
interface Visit {
  /** 들어온 곳: x, discord, artmug, google … / 알 수 없으면 direct */
  from: string
  /** 알아낸 방법: utm · click_id · referrer · app(앱 안 브라우저) · none */
  by: string
}

/** 유입 주소 · utm_source를 한 이름으로 모음 */
const SOURCES: [name: string, domains: string[], utm: string[]][] = [
  ['x', ['t.co', 'x.com', 'twitter.com', 'com.twitter.android'], ['x', 'twitter']],
  ['discord', ['discord.com', 'discordapp.com', 'com.discord'], ['discord']],
  ['artmug', ['artmug.kr'], ['artmug']],
  ['crepe', ['crepe.cm'], ['crepe']],
  ['postype', ['posty.pe', 'postype.com'], ['postype']],
  ['connex', ['connecspace.com'], ['connex', 'connecspace']],
  ['booth', ['booth.pm'], ['booth']],
]

const inDomain = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`)
const sourceOf = (host: string) => SOURCES.find(([, domains]) => domains.some((d) => inDomain(host, d)))?.[0]

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function detectVisit(): Visit | null {
  const query = new URLSearchParams(window.location.search)
  const utm = query.get('utm_source')?.trim().toLowerCase()
  if (utm) return { from: SOURCES.find(([, , names]) => names.includes(utm))?.[0] ?? utm, by: 'utm' }
  if (query.has('twclid')) return { from: 'x', by: 'click_id' }

  const host = hostOf(document.referrer)
  if (host && host !== window.location.hostname.replace(/^www\./, '')) {
    return { from: sourceOf(host) ?? host, by: 'referrer' }
  }
  // X 앱 안 브라우저는 들어온 주소를 안 남길 때가 있어 브라우저 이름으로 한 번 더 확인
  if (/Twitter/i.test(navigator.userAgent)) return { from: 'x', by: 'app' }
  return null
}

let visit: Visit = { from: 'direct', by: 'none' }

/** gtag 명령은 배열이 아니라 arguments 그대로 넣어야 GA4가 읽음 */
const gtag: (...args: unknown[]) => void = function () {
  const w = window as Window & { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer ?? []
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer.push(arguments)
}

/** 이벤트 보내기. 어디서 들어온 방문인지(visit_from)가 항상 같이 붙음 */
export function track(name: string, params: Params = {}) {
  gtag('event', name, { ...params, visit_from: visit.from, send_to: GA4_ID })
}

/** 바깥 신청 · 문의 링크 → 이벤트 이름 */
const PLATFORMS = ['artmug', 'crepe', 'postype', 'connex']

function trackLink(e: MouseEvent) {
  const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null
  if (!a) return
  const to = sourceOf(hostOf(a.href))
  if (a.href === site.links.discord) track('click_discord')
  else if (a.href === site.links.x) track('click_x')
  else if (to && PLATFORMS.includes(to)) track('click_platform', { platform: to })
  else if (to === 'booth') track('click_booth', { link_url: a.href })
}

/** 앱 시작 때 한 번: 유입 경로를 알아내 보내고, 바깥 링크 누름을 지켜봄 */
export function startAnalytics() {
  let saved: Visit | null = null
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  } catch {
    // 저장이 막혀 있으면 이번 화면에서만 기억
  }
  const found = detectVisit()
  visit = found ?? saved ?? visit
  // 새로고침처럼 같은 방문이 이어질 때는 다시 보내지 않음
  if (!saved || saved.from !== visit.from) track('visit_source', { detect_by: visit.by })
  try {
    sessionStorage.setItem(KEY, JSON.stringify(visit))
  } catch {
    // 위와 같음
  }
  document.addEventListener('click', trackLink, true)
}

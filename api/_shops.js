// BOOTH가 아닌 상점의 상품 페이지 읽기 (EDEN · VTYLE SHOP)
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" }
const plain = (html) => (html ?? '').replace(/<br[^>]*>|<\/(?:p|h\d|div|li)>/g, '\n').replace(/<a [^>]*href="([^"]+)"[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, k) => entities[k])
const day = (iso) => iso?.slice(0, 10) ?? ''

const tabOf = (s = '') => (/avatar|아바타/i.test(s) ? ['avatar'] : /cloth|의상/i.test(s) ? ['outfit'] : /hair|헤어/i.test(s) ? ['hair'] : [])

function eden(html, id) {
  const json = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1]
  const all = Object.values(JSON.parse(json).props?.pageProps?.fallback ?? {})
  const d = all.find((x) => x?.id === Number(id) && x.itemPackages)
  if (!d) return null
  const image = d.images?.[0]
  const packs = d.itemPackages ?? []
  return {
    name: d.nameKo || d.name,
    shop: html.match(/property="og:title" content="[^"]* - ([^"]*?) \| EDEN/)?.[1] ?? '',
    // 원본은 1MB가 넘기도 해서 상점이 만든 작은 사진을 씀
    thumb: image?.mainThumbnailPath ?? image?.path ?? html.match(/property="og:image" content="([^"]+)"/)?.[1] ?? '',
    released: day(d.publishedAt ?? d.createdAt),
    tabs: tabOf(d.itemCategory?.name),
    title: [d.nameKo, d.name, d.nameJa].filter(Boolean).join(' '),
    body: [d.descriptionKo || d.description, d.descriptionJa].map(plain).concat(packs.flatMap((p) => [p.name, p.nameJa, p.description])).filter(Boolean).join('\n'),
    tags: (d.tags ?? []).map((t) => (typeof t === 'string' ? t : t?.name)).filter(Boolean),
    // 규약은 일본어 원본부터
    licenses: [...new Set(packs.flatMap((p) => [p.licenseUrlJa, p.licenseUrl]).filter(Boolean))],
  }
}

function vtyle(html) {
  const d = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((x) => x['@type'] === 'Product')
  if (!d) return null
  // 본문은 페이지가 쓰는 자료(따옴표 글) 안에 있음. 그중 가장 긴 글이 상품 글
  const strings = [...html.matchAll(/(?:description|content)\w*:"((?:[^"\\]|\\.)*)"/g)].map((m) => {
    try {
      return JSON.parse(`"${m[1].replace(/\\x([0-9a-f]{2})/gi, '\\u00$1')}"`)
    } catch {
      return ''
    }
  })
  const body = strings.sort((a, b) => b.length - a.length)[0] || d.description
  const options = [...html.matchAll(/(?:name|title):"((?:[^"\\]|\\.){1,80})"/g)].map((m) => m[1])
  const tags = html.match(/tags:\$R\[\d+\]=\[("[^\]]*")\]/)?.[1]
  // 출시일은 안 알려 줘서, 상품 사진을 올린 날 중 가장 이른 날
  const days = (d.image ?? []).map((u) => u.match(/\/(20\d\d-\d\d-\d\d)\//)?.[1]).filter(Boolean).sort()
  return {
    name: d.name,
    shop: d.brand?.name ?? '',
    thumb: d.image?.[0] ?? '',
    released: days[0] ?? '',
    tabs: [],
    title: d.name,
    body: [plain(body), ...options].join('\n'),
    tags: tags ? JSON.parse(`[${tags}]`) : [],
    licenses: [],
  }
}

/** id: eden:숫자 · vtyle:숫자. 없는 상품이면 null */
export async function readShop(id) {
  const [kind, no] = id.split(':')
  const url = kind === 'eden' ? `https://eden-world.net/ko/market/${no}` : `https://shop.vtyle.com/products/${no}?hl=ko`
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`${kind} ${res.status}`)
  const html = await res.text()
  return kind === 'eden' ? eden(html, no) : vtyle(html)
}

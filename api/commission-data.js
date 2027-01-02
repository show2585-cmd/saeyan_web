// 아트머그 커미션 페이지(saeyan.heysaeyan.workers.dev)가 불러 쓰는 스크립트. 넣는 법: docs/commission-page-db.md
// DB를 못 읽으면 아무것도 바꾸지 않아서, 그 페이지에 적혀 있는 값이 그대로 나온다.
const SITE = 'https://heysaeyan.shop'

/** 커미션 페이지 안에서 실행되는 코드 */
function client(db) {
  const won = (n) => n.toLocaleString('ko-KR')
  const fixed = (p) => /^[\d,]+원$/.test(p)
  window.SAEYAN_DB = {
    openDiscount: db.openDiscount,
    reviewDiscount: db.reviewDiscount,
    applyItems() {
      window.OWNED_ITEMS = db.items
    },
    applyPrices(SETS, GROUPS) {
      for (const kind of ['debut', 'personal'])
        SETS[kind].list.forEach((x) => {
          const found = db.sets[kind].find((s) => s.name === x.name)
          if (found) x.price = won(found.price)
        })
      for (const g of GROUPS) {
        const rows = g.title === '단독 작업' ? db.singles : db.groups.find((x) => x.title === g.title)?.rows
        if (!rows) continue
        // '무료', '상담 후 안내'처럼 금액이 아닌 줄은 페이지에 적힌 대로 둠
        const kept = g.rows.flatMap((r) => {
          if (!fixed(r[2])) return [r]
          const o = rows.find((x) => x.name === r[0])
          return o ? [[o.name, o.desc || '', `${won(o.price)}원`]] : []
        })
        const added = rows.filter((o) => !g.rows.some((r) => r[0] === o.name))
        g.rows = [...kept, ...added.map((o) => [o.name, o.desc || '', `${won(o.price)}원`])]
        if (fixed(String(g.from).replace('~', '')) && rows.length)
          g.from = `${won(Math.min(...rows.map((o) => o.price)))}원~`
      }
      // 문의 양식의 단독 작업 체크 칸 (HTML에 가격이 적혀 있음)
      document.querySelectorAll('#fb-single-0, #fb-single-1, #fb-single-2').forEach((el) => {
        const name = el.value.split('|')[0]
        const o =
          db.singles.find((s) => s.name.startsWith(name)) ||
          db.groups.flatMap((g) => g.rows).find((r) => r.name === name)
        if (!o) return
        el.value = `${name}|${o.price}`
        const label = el.parentElement.querySelector('.pr')
        if (label) label.textContent = `${won(o.price)}원`
      })
    },
  }
}

const script = (body, cache) =>
  new Response(body, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': cache } })

export async function GET() {
  const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
  const read = async (path) => {
    const res = await fetch(`${base}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }
  try {
    const [rows, [{ data: d }]] = await Promise.all([
      read('booth_items?select=*&order=released.desc,sort_order'),
      read('commission_pricing?select=data'),
    ])
    if (!rows.length || !d.groups?.length || !d.singles?.length || !d.sets?.debut || !d.sets.personal)
      throw new Error('incomplete')
    const artmug = (list) => list.map((x) => ({ name: x.name, price: x.artmugPrice }))
    const db = {
      openDiscount: d.openDiscount,
      reviewDiscount: d.reviewDiscount,
      sets: { debut: artmug(d.sets.debut), personal: artmug(d.sets.personal) },
      singles: d.singles.filter((s) => s.artmugName).map((s) => ({ name: s.artmugName, price: s.artmugPrice })),
      groups: d.groups.filter((g) => !g.soon).map(({ title, rows }) => ({ title, rows })),
      items: rows.map((r) => ({
        id: r.id.startsWith('eden:') ? r.id : Number(r.id),
        name: r.name,
        shop: r.shop,
        thumb: r.thumb.startsWith('/') ? SITE + r.thumb : r.thumb,
        released: r.released,
        tabs: r.tabs,
        avatars: r.avatars,
        avatarCount: r.avatar_count,
        ...(r.free && { free: true }),
        ...(r.all_avatars && { allAvatars: true }),
        ...(r.note && { note: r.note }),
      })),
    }
    // 1분 동안은 저장해 둔 것을 바로 주고, 그 뒤에는 옛것을 주면서 뒤에서 새로 받음
    return script(`(${client})(${JSON.stringify(db)})\n`, 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400')
  } catch {
    return script('// DB를 못 읽음\n', 'no-store')
  }
}

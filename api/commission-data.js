// 아트머그 커미션 페이지(saeyan.heysaeyan.workers.dev)가 불러 쓰는 스크립트 (같은 저장소의 견적 계산기 calc도 씀). 안내: docs/commission-page-db.md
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
    directOff: db.directOff,
    /** 판매 상태와 예시 구성. DB에 있는 작품만 맞춤 */
    applyWorks(WORKS) {
      for (const w of WORKS) {
        w.outfits = db.outfits[w.name] || []
        const status = db.statuses[w.name]
        if (!status) continue
        w.sold = status === 'sold'
        w.reserved = status === 'reserved'
      }
    },
    applyPrices(SETS, GROUPS) {
      // 관리자 페이지에서 숨기거나 준비중으로 바꾼 묶음은 뺌
      for (let i = GROUPS.length - 1; i >= 0; i--)
        if (GROUPS[i].title !== '단독 작업' && !db.groups.some((g) => g.title === GROUPS[i].title)) GROUPS.splice(i, 1)
      for (const kind of ['debut', 'personal'])
        SETS[kind].list.forEach((x) => {
          const found = db.sets[kind].find((s) => s.name === x.name)
          if (found) x.price = won(found.price)
        })
      for (const g of GROUPS) {
        const rows = g.title === '단독 작업' ? db.singles : db.groups.find((x) => x.title === g.title)?.rows
        if (!rows) continue
        // 순서는 관리자 페이지를 따름. '무료', '상담 후 안내'처럼 금액이 아닌 줄은 페이지에 적힌 자리에 그대로 둠
        const next = rows
          .filter((o) => !g.rows.some((r) => r[0] === o.name && !fixed(r[2])))
          .map((o) => [o.name, o.desc || '', `${won(o.price)}원`])
        g.rows.forEach((r, i) => {
          if (!fixed(r[2])) next.splice(i, 0, r)
        })
        g.rows = next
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
    const [rows, [{ data: d }], works, outfits] = await Promise.all([
      read('booth_items?select=*&order=released.desc,sort_order'),
      read('commission_pricing?select=data'),
      read('work_status?select=work_id,title,status'),
      // 예시 구성을 못 읽어도 나머지는 그대로 나오게
      read('work_outfits?select=work_id,name,item_ids&order=id').catch(() => []),
    ])
    if (!rows.length || !d.groups?.length || !d.singles?.length || !d.sets?.debut || !d.sets.personal)
      throw new Error('incomplete')
    const artmug = (list) => list.map((x) => ({ name: x.name, price: x.artmugPrice }))
    const off = (list, name) => Object.fromEntries(list.map((x) => [x[name], x.artmugPrice - x.price]))
    const db = {
      openDiscount: d.openDiscount,
      reviewDiscount: d.reviewDiscount,
      sets: { debut: artmug(d.sets.debut), personal: artmug(d.sets.personal) },
      singles: d.singles.filter((s) => s.artmugName).map((s) => ({ name: s.artmugName, price: s.artmugPrice })),
      groups: d.groups.filter((g) => !g.soon).map(({ title, rows }) => ({ title, rows })),
      // 직거래(heysaeyan.shop)가 얼마나 싼지. 견적 계산기(calc)가 씀
      directOff: {
        sets: { debut: off(d.sets.debut, 'name'), personal: off(d.sets.personal, 'name') },
        singles: off(d.singles.filter((s) => s.artmugName), 'artmugName'),
      },
      statuses: Object.fromEntries(works.map((w) => [w.title, w.status])),
      // 작품 이름 → 예시 구성 [{ name, ids }]. ids는 보유 상품 번호
      outfits: Object.fromEntries(
        works.map((w) => [
          w.title,
          outfits.filter((o) => o.work_id === w.work_id).map((o) => ({ name: o.name, ids: o.item_ids })),
        ]),
      ),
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

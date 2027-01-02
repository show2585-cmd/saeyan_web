// 관리자 페이지에서 BOOTH 상품 링크를 넣으면 이름 · 상점 · 사진 · 출시일을 채워 줌. 관리자만 쓸 수 있음
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** BOOTH 분류 → 보유 상품 탭 (모르면 비워서 직접 고르게) */
const tabOf = (name = '') => (/character/i.test(name) ? ['avatar'] : /clothing/i.test(name) ? ['outfit'] : /hair/i.test(name) ? ['hair'] : [])

export async function GET(request) {
  const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
  const id = new URL(request.url, 'http://localhost').searchParams.get('id') ?? ''
  const auth = request.headers.get('authorization') ?? ''
  if (!/^\d{1,12}$/.test(id)) return reply({ error: '상품 번호가 맞지 않아요.' }, 400)
  if (!auth.startsWith('Bearer ')) return reply({ error: '로그인이 필요해요.' }, 401)
  try {
    const admin = await fetch(`${base}/rest/v1/rpc/is_admin`, {
      method: 'POST',
      headers: { apikey: key, Authorization: auth, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(5000),
    })
    if (!admin.ok || (await admin.json()) !== true) return reply({ error: '관리자만 쓸 수 있어요.' }, 403)

    const res = await fetch(`https://booth.pm/ko/items/${id}.json`, { signal: AbortSignal.timeout(8000) })
    if (res.status === 404) return reply({ error: 'BOOTH에 없는 상품이에요.' }, 404)
    if (!res.ok) throw new Error(`BOOTH ${res.status}`)
    const d = await res.json()
    return reply({
      name: d.name,
      shop: d.shop?.name ?? '',
      thumb: d.images?.[0]?.resized?.replace('/c/72x72_a2_g5/', '/c/300x300_a2_g5/') ?? '',
      released: d.published_at?.slice(0, 10) ?? '',
      tabs: tabOf(d.category?.name),
    })
  } catch {
    return reply({ error: 'BOOTH에서 정보를 못 받았어요. 직접 적어 주세요.' }, 502)
  }
}

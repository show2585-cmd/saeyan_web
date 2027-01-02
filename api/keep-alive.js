// Supabase 무료 프로젝트는 1주일 동안 안 쓰면 멈춤. Vercel Cron(vercel.json)이 매일 불러서 DB를 한 번 읽음
export async function GET() {
  const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
  const headers = { 'Cache-Control': 'no-store' }
  if (!base || !key) return Response.json({ ok: false, reason: 'no env' }, { status: 500, headers })
  try {
    const res = await fetch(`${base}/rest/v1/booth_items?select=id&limit=1`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(8000),
    })
    return Response.json({ ok: res.ok }, { status: res.ok ? 200 : 502, headers })
  } catch {
    return Response.json({ ok: false }, { status: 502, headers })
  }
}

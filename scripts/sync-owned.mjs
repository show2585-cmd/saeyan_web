// 보유 상품 원본은 Supabase의 booth_items 표. 빌드할 때 받아서 예비 목록 items.ts를 만든다.
// (사이트가 DB를 못 읽을 때 쓰는 목록) DB를 못 읽으면 저장돼 있는 items.ts를 그대로 쓴다.
import { readFileSync, writeFileSync } from 'node:fs'

try {
  process.loadEnvFile(new URL('../.env', import.meta.url))
} catch {
  // 배포 서버에는 .env가 없고 환경변수가 바로 들어 있음
}

const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env

const quote = (s) => `'${String(s).replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n')}'`
const value = (v) =>
  Array.isArray(v) ? `[${v.map(value).join(', ')}]` : typeof v === 'string' ? quote(v) : String(v)

async function sync() {
  if (!base || !key) return console.warn('보유 상품: Supabase 환경변수가 없어 저장된 목록을 씀')
  const res = await fetch(`${base}/rest/v1/booth_items?select=*&order=released.desc,sort_order`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const rows = await res.json()
  if (!rows.length) throw new Error('목록이 비어 있음')

  const lines = rows.map((r) => {
    const item = {
      id: r.id.startsWith('eden:') ? r.id : Number(r.id),
      name: r.name,
      shop: r.shop,
      thumb: r.thumb,
      released: r.released,
      tabs: r.tabs,
      avatars: r.avatars,
      avatarCount: r.avatar_count,
      ...(r.free && { free: true }),
      ...(r.all_avatars && { allAvatars: true }),
      ...(r.note && { note: r.note }),
    }
    return `  { ${Object.entries(item)
      .map(([k, v]) => `${k}: ${value(v)}`)
      .join(', ')} },`
  })

  const file = new URL('../src/entities/booth-item/model/items.ts', import.meta.url)
  const next = `// 자동 생성 파일 — 직접 고치지 마세요. 원본: Supabase booth_items 표 (scripts/sync-owned.mjs)
import type { BoothItem } from './types'

export const boothItems: BoothItem[] = [
${lines.join('\n')}
]
`
  if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== next) {
    writeFileSync(file, next)
    console.log(`보유 상품 ${lines.length}개를 items.ts에 저장`)
  }
}

await sync().catch((e) => console.warn(`보유 상품: DB를 못 읽어 저장된 목록을 씀 (${e.message})`))

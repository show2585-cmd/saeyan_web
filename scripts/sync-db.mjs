// 보유 상품 · 가격 · Q&A · 판매 상태 · 예시 구성 원본은 Supabase DB. 빌드할 때 받아서 예비 값(items.ts · *-saved.ts)을 만든다.
// (사이트가 DB를 못 읽을 때 쓰는 값) DB를 못 읽으면 저장돼 있는 파일을 그대로 쓴다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

try {
  process.loadEnvFile(new URL('../.env', import.meta.url))
} catch {
  // 배포 서버에는 .env가 없고 환경변수가 바로 들어 있음
}

const { VITE_SUPABASE_URL: base, VITE_SUPABASE_PUBLISHABLE_KEY: key } = process.env
const NOTE = '// 자동 생성 파일 — 직접 고치지 마세요. 원본: Supabase'

const quote = (s) => `'${String(s).replaceAll('\\', '\\\\').replaceAll("'", "\\'").replace(/\r\n?|\n/g, '\\n')}'`
const value = (v) => {
  if (Array.isArray(v)) return `[${v.map(value).join(', ')}]`
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${value(x)}`).join(', ')} }`
  return typeof v === 'string' ? quote(v) : String(v)
}
const lines = (list, pad) => list.map((x) => `${pad}${value(x)},`).join('\n')

async function read(path) {
  const res = await fetch(`${base}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

function save(path, text) {
  const file = new URL(`../src/entities/${path}`, import.meta.url)
  if (existsSync(file) && readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === text) return
  writeFileSync(file, text)
  console.log(`DB에서 새로 저장: ${path}`)
}

async function syncItems() {
  const rows = await read('booth_items?select=*&order=released.desc,sort_order')
  if (!rows.length) throw new Error('목록이 비어 있음')
  const items = rows.map((r) => ({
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
  }))
  save(
    'booth-item/model/items.ts',
    `${NOTE} booth_items 표 (scripts/sync-db.mjs)
import type { BoothItem } from './types'

export const boothItems: BoothItem[] = [
${lines(items, '  ')}
]
`,
  )
}

async function syncPricing() {
  const d = (await read('commission_pricing?select=data'))[0]?.data
  if (d?.sets?.debut?.length !== 3 || d.sets.personal?.length !== 3 || !d.singles?.length || !d.groups?.length)
    throw new Error('가격 데이터가 빠져 있음')
  const set = (k) => lines(d.sets[k].map(({ name, price }) => ({ name, price })), '      ')
  const singles = d.singles.map(({ label, work, desc, price }) => ({ label, work, desc, price }))
  const rows = (g) => lines(g.rows.map(({ name, desc, price }) => ({ name, ...(desc && { desc }), price })), '        ')
  save(
    'commission/model/pricing-saved.ts',
    `${NOTE} commission_* 표 (scripts/sync-db.mjs)
import type { PricingData } from './types'

export const savedPricing: PricingData = {
  openDiscount: ${Number(d.openDiscount)},
  reviewDiscount: ${Number(d.reviewDiscount)},
  sets: {
    debut: [
${set('debut')}
    ],
    personal: [
${set('personal')}
    ],
  },
  singles: [
${lines(singles, '    ')}
  ],
  groups: [
${d.groups.map((g) => `    {\n      title: ${quote(g.title)},\n${g.soon ? '      soon: true,\n' : ''}      rows: [\n${rows(g)}\n      ],\n    },`).join('\n')}
  ],
}
`,
  )
}

async function syncFaqs() {
  const rows = await read('faqs?select=question,answer,link,keywords&order=sort_order,id')
  if (!rows.length) throw new Error('목록이 비어 있음')
  const faqs = rows.map((r) => ({
    q: r.question,
    a: r.answer,
    ...(r.link && { link: r.link }),
    ...(r.keywords && { keywords: r.keywords }),
  }))
  save(
    'commission/model/faq-saved.ts',
    `${NOTE} faqs 표 (scripts/sync-db.mjs)
import type { Faq } from './types'

export const savedFaqs: Faq[] = [
${lines(faqs, '  ')}
]
`,
  )
}

async function syncWorkStatus() {
  const rows = await read('work_status?select=work_id,status&order=work_id')
  if (!rows.length) throw new Error('목록이 비어 있음')
  save(
    'work/model/status-saved.ts',
    `${NOTE} work_status 표 (scripts/sync-db.mjs)
import type { WorkStatus } from './types'

export const savedWorkStatus: Record<string, WorkStatus> = {
${rows.map((r) => `  ${quote(r.work_id)}: ${quote(r.status)},`).join('\n')}
}
`,
  )
}

// 예시 구성은 하나도 없을 수 있음
async function syncWorkOutfits() {
  const rows = await read('work_outfits?select=id,work_id,name,item_ids&order=id')
  const outfits = rows.map((r) => ({ id: r.id, workId: r.work_id, name: r.name, itemIds: r.item_ids }))
  save(
    'work/model/outfits-saved.ts',
    `${NOTE} work_outfits 표 (scripts/sync-db.mjs)
import type { WorkOutfit } from './types'

export const savedWorkOutfits: WorkOutfit[] = [
${lines(outfits, '  ')}
]
`,
  )
}

if (!base || !key) console.warn('Supabase 환경변수가 없어 저장된 값을 씀')
else
  await Promise.all(
    Object.entries({ '보유 상품': syncItems, 가격: syncPricing, 'Q&A': syncFaqs, '판매 상태': syncWorkStatus, '예시 구성': syncWorkOutfits }).map(([name, run]) =>
      run().catch((e) => console.warn(`${name}: DB를 못 읽어 저장된 값을 씀 (${e.message})`)),
    ),
  )

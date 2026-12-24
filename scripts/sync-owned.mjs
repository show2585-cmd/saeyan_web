// 보유 상품 원본은 커미션 페이지의 owned-items.js 하나. 여기서 items.ts와 EDEN 썸네일을 만든다.
// 원본 폴더가 없는 곳(배포 서버 등)에서는 아무것도 하지 않고 저장돼 있는 items.ts를 그대로 쓴다.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const web = new URL('..', import.meta.url)
const source = new URL('../../3dV/commission/character/3d-avatar/', web)
const list = new URL('owned-items.js', source)

if (existsSync(list)) {
  const sandbox = { window: {} }
  runInNewContext(readFileSync(list, 'utf8'), sandbox)

  const quote = (s) => `'${String(s).replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
  const value = (v) =>
    Array.isArray(v) ? `[${v.map(value).join(', ')}]` : typeof v === 'string' ? quote(v) : String(v)

  const lines = sandbox.window.OWNED_ITEMS.map((item) => {
    const local = !item.thumb.startsWith('http')
    if (local) copyFileSync(new URL(item.thumb, source), new URL(`public/${item.thumb}`, web))
    const out = local ? { ...item, thumb: `/${item.thumb}` } : item
    return `  { ${Object.entries(out)
      .map(([k, v]) => `${k}: ${value(v)}`)
      .join(', ')} },`
  })

  const file = new URL('src/entities/booth-item/model/items.ts', web)
  const next = `// 자동 생성 파일 — 직접 고치지 마세요. 원본: 커미션 페이지 3d-avatar/owned-items.js (scripts/sync-owned.mjs)
import type { BoothItem } from './types'

export const boothItems: BoothItem[] = [
${lines.join('\n')}
]
`
  if (!existsSync(file) || readFileSync(file, 'utf8') !== next) {
    writeFileSync(file, next)
    console.log(`보유 상품 ${lines.length}개 → ${fileURLToPath(file)}`)
  }
}

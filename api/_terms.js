// 상품 페이지에 걸린 이용 규약(VN3 양식 PDF · 구글 문서)에서 방송 · 법인 이용 조건과 특기 사항을 읽음
import { extractText, getDocumentProxy } from 'unpdf'

const wait = () => AbortSignal.timeout(8000)
const fileId = (u) => u.match(/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:[^#]*&)?id=)([\w-]{20,})/)?.[1]
const docId = (u) => u.match(/docs\.google\.com\/document\/d\/([\w-]{20,})/)?.[1]
const folderId = (u) => u.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]{20,})/)?.[1]

/** 상품 페이지에서 규약 파일일 수 있는 링크만. 구글 드라이브 · 구글 문서와 짧은 규약 주소(/license/…) */
export function termLinks(html) {
  const start = html.indexOf('<article')
  const links = [...html.slice(Math.max(0, start)).matchAll(/https:\/\/[\w./?=&;%-]+/g)].map((m) => m[0].replace(/&amp;/g, '&'))
  return [...new Set(links)].filter((u) => fileId(u) || docId(u) || folderId(u) || /^https:\/\/[^/]+\/license\/ja$/.test(u)).slice(0, 6)
}

async function readFile(id) {
  const res = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download`, { signal: wait() })
  const size = Number(res.headers.get('content-length') ?? 0)
  if (!res.ok || size > 8_000_000) return ''
  const bytes = new Uint8Array(await res.arrayBuffer())
  if (String.fromCharCode(...bytes.slice(0, 4)) !== '%PDF') return ''
  return (await extractText(await getDocumentProxy(bytes), { mergePages: true })).text
}

async function readLink(url) {
  let u = url
  if (/\/license\/ja$/.test(u)) {
    // 짧은 주소는 구글로 이어질 때만 따라감
    const res = await fetch(u, { redirect: 'manual', signal: wait() })
    u = res.headers.get('location') ?? ''
  }
  if (fileId(u)) return [await readFile(fileId(u))]
  if (docId(u)) {
    const res = await fetch(`https://docs.google.com/document/d/${docId(u)}/export?format=txt`, { signal: wait() })
    return [res.ok ? await res.text() : '']
  }
  if (folderId(u)) {
    const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${folderId(u)}`, { signal: wait() })
    const files = [...(await res.text()).matchAll(/file\/d\/([\w-]{20,})/g)].map((m) => m[1])
    return Promise.all([...new Set(files)].slice(0, 5).map((id) => readFile(id).catch(() => '')))
  }
  return []
}

/** no = 안 됨 · ask = 따로 문의 · ok = 됨 · rule = 조건부 (작가가 직접 쓴 조건) */
const answer = (s) => (!s ? null : s.startsWith('許可しません') ? 'no' : s.startsWith('権利者に') ? 'ask' : /^(?:許可します|営利)/.test(s) ? 'ok' : s.includes('許可します') ? 'rule' : null)

/** PDF는 문장 중간에서 줄이 끊겨서, 문장이 안 끝난 줄은 다음 줄과 이음 */
const joinLines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).reduce((out, l) => {
  const last = out.at(-1)
  if (last && last.length > 24 && !/[。.!:)）\-=]$/.test(last) && !/^[-・●■※○①-⑳\d(（=]/.test(l)) out[out.length - 1] = last + l
  else out.push(l)
  return out
}, []).join('\n')

/** 일본어 원본 규약에서 읽음 (다른 언어판은 글자가 빠지거나 참고용이라 안 씀). VN3 양식이 아니면 null */
export function parseTerms(text) {
  const t = text.normalize('NFKC')
  const flat = t.replace(/\s+/g, '')
  const stream = answer(flat.match(/配信\(YouTubeを含みます\)、放送への利用(.{0,80}?(?:許可します|許可しません|問い合わせて下さい))/)?.[1])
  const company = answer(flat.match(/法人による利用(.{0,80}?(?:許可します|許可しません|問い合わせて下さい))/)?.[1])
  if (!stream && !company) return null
  const special = t.match(/X\.?\s*特記事項([\s\S]*?)許諾対象データ/)?.[1] ?? ''
  return { stream, company, special: joinLines(special).slice(0, 6000) }
}

async function readAll(html) {
  const texts = (await Promise.all(termLinks(html).map((u) => readLink(u).catch(() => [])))).flat()
  for (const text of texts) {
    const found = parseTerms(text)
    if (found) return found
  }
  return null
}

/** 규약 읽기. 오래 걸리면 기다리지 않고 null (불러오기가 늦어지지 않게) */
export const readTerms = (html) => Promise.race([readAll(html).catch(() => null), new Promise((done) => setTimeout(done, 7000, null))])

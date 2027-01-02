import { useSyncExternalStore } from 'react'

import { boothItems } from './list'
import { ownedItemIdOf, ownedItemUrl, type BoothItem, type OwnedItemId } from './types'

/**
 * 담은 상품(하트): 보유 상품 페이지와 문의 양식이 같이 씀. 브라우저에 기억해서 페이지를 옮겨도 남음.
 * 문의 양식에서는 상품 링크 칸 내용이 기준이라, 칸을 고치면 여기도 따라 바뀜.
 */
const KEY = 'booth-picks'
const listeners = new Set<() => void>()
let cache: OwnedItemId[] | null = null

function read(): OwnedItemId[] {
  if (cache) return cache
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    cache = Array.isArray(v) ? v.filter((id) => boothItems.some((item) => item.id === id)) : []
  } catch {
    cache = []
  }
  return cache
}

export function setBoothPicks(ids: OwnedItemId[]) {
  const owned = ids.filter((id, i) => ids.indexOf(id) === i && boothItems.some((b) => b.id === id))
  const now = read()
  if (owned.length === now.length && owned.every((id, i) => id === now[i])) return
  cache = owned
  try {
    localStorage.setItem(KEY, JSON.stringify(owned))
  } catch {
    // 저장이 막힌 브라우저는 이 페이지에서만 기억
  }
  listeners.forEach((l) => l())
}

export function toggleBoothPick(id: OwnedItemId) {
  const now = read()
  setBoothPicks(now.includes(id) ? now.filter((x) => x !== id) : [...now, id])
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY: OwnedItemId[] = []
export const useBoothPicks = () => useSyncExternalStore(subscribe, read, () => EMPTY)

/** 링크 칸 글에서 보유 상품 번호만 */
export const pickedIdsIn = (links: string) =>
  links
    .split('\n')
    .map(ownedItemIdOf)
    .filter((id): id is OwnedItemId => boothItems.some((b) => b.id === id))

const isOwnedLine = (line: string) => {
  const id = ownedItemIdOf(line)
  return !!id && boothItems.some((b) => b.id === id)
}

/**
 * 링크 칸에 상품 한 줄 넣기 · 빼기. 빼면 그 줄만 빠지고 나머지는 그대로.
 * 넣으면 보유 상품 줄을 맨 위에 모으고(기존 순서 유지) 그 끝에 새 줄, 직접 쓴 다른 줄은 그 아래 순서 그대로
 */
export function toggleLinkLine(links: string, id: OwnedItemId): string {
  const lines = links.split('\n')
  if (lines.some((l) => ownedItemIdOf(l) === id)) return lines.filter((l) => ownedItemIdOf(l) !== id).join('\n')
  const owned = lines.filter(isOwnedLine)
  const rest = lines.filter((l) => !isOwnedLine(l))
  while (rest.length && !rest[0].trim()) rest.shift()
  while (rest.length && !rest[rest.length - 1].trim()) rest.pop()
  return [...owned, ownedItemUrl(id), ...rest].join('\n')
}

/** 여러 상품을 한 번에 넣기 (이미 있는 것은 그대로) · 빼기 */
export const addLinkItems = (links: string, ids: OwnedItemId[]) =>
  ids.reduce((acc, id) => (pickedIdsIn(acc).includes(id) ? acc : toggleLinkLine(acc, id)), links)
export const removeLinkItems = (links: string, ids: OwnedItemId[]) =>
  ids.reduce((acc, id) => (pickedIdsIn(acc).includes(id) ? toggleLinkLine(acc, id) : acc), links)

/** 보유 상품 줄만 전부 지움 (직접 쓴 다른 링크·메모는 그대로) */
export function clearOwnedLines(links: string): string {
  const rest = links.split('\n').filter((l) => !isOwnedLine(l))
  while (rest.length && !rest[0].trim()) rest.shift()
  return rest.join('\n')
}

/** 담은 상품 중 링크 칸에 아직 없는 것을 뒤에 붙임 (보유 상품 페이지에서 문의로 넘어왔을 때) */
export function mergePicksInto(links: string): string {
  const have = new Set(links.split('\n').map(ownedItemIdOf))
  return read()
    .filter((id) => !have.has(id))
    .reduce((acc, id) => toggleLinkLine(acc, id), links)
}

/**
 * 링크 칸을 작가 보유 / 미보유로 나눔. 어디서 넣었든 상품 번호로 판단.
 * owned = 보유 상품(중복 제거), notOwned = 보유 목록에 없는 BOOTH · EDEN · VTYLE 링크 줄, notes = 나머지 링크와 메모
 */
export function splitLinks(links: string) {
  const owned: BoothItem[] = []
  const notOwned: string[] = []
  const notes: string[] = []
  for (const raw of links.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const id = ownedItemIdOf(line)
    const item = id ? boothItems.find((b) => b.id === id) : undefined
    if (item) {
      if (!owned.includes(item)) owned.push(item)
    } else if (typeof id === 'number') {
      // 링크를 뒤에서부터 지우는 중이면 번호가 보유 상품 번호의 앞부분만 남음 — 미보유로 세지 않음
      if (!boothItems.some((b) => typeof b.id === 'number' && String(b.id).startsWith(String(id)))) notOwned.push(line)
    } else if (id) notOwned.push(line)
    else notes.push(line)
  }
  return { owned, notOwned, notes }
}

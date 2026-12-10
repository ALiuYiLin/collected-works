import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { assertId, assertTabs, idFromKey, splitFrontmatter, toItem } from '../lib/markdown'
import { sha16 } from '../lib/hash'
import type { WorkItem } from '../types'
import type { WorksStorage } from './storage'

export interface LocalWork {
  file: string
  id: string
  hash: string
  markdown: string
  key: string
  md: string
  item: WorkItem
}

export function readLocalWork(storage: WorksStorage, file: string): LocalWork {
  const markdown = readFileSync(file, 'utf8')
  const { frontmatter, body } = splitFrontmatter(markdown)
  const id = assertId(String(frontmatter.id ?? idFromKey(basename(file))))

  assertTabs(frontmatter, body)

  const hash = sha16(markdown)
  const key = storage.mdKey(hash)
  const md = storage.publicKey(key)

  return {
    file,
    id,
    hash,
    markdown,
    key,
    md,
    item: toItem({ ...frontmatter, id }, md),
  }
}

export async function rebuildIndex(storage: WorksStorage): Promise<WorkItem[]> {
  const items: WorkItem[] = []

  for (const entry of await storage.listMarkdown()) {
    const markdown = await storage.getText(entry.key)
    if (markdown === null) continue

    try {
      const { frontmatter } = splitFrontmatter(markdown)
      items.push(toItem(frontmatter, storage.publicKey(entry.key)))
    } catch (error) {
      console.warn(`[skip] ${entry.key}: ${(error as Error).message}`)
    }
  }

  await storage.writeIndex(items)
  return items
}

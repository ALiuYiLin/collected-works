import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { walkMarkdown } from '../lib/walk'
import { readLocalWork, rebuildIndex, type LocalWork } from '../services/works'
import type { WorksStorage } from '../services/storage'
import { emit } from '../output/logger'

interface WorksDiff {
  kind: 'local-only' | 'remote-only' | 'changed' | 'works.json' | 'site.json'
  path: string
}

export async function checkCommand(storage: WorksStorage, from: string | undefined, json: boolean): Promise<void> {
  const fromDir = from ?? join(process.cwd(), 'works')
  if (!existsSync(fromDir)) throw new Error(`目录不存在：${fromDir}`)

  const differences: WorksDiff[] = []
  const localWorks: LocalWork[] = []

  for (const file of walkMarkdown(fromDir)) {
    const rel = relative(fromDir, file).replace(/\\/g, '/')
    if (rel.startsWith('assets/')) continue

    try {
      localWorks.push(readLocalWork(storage, file))
    } catch (error) {
      console.warn(`[skip] ${rel}: ${(error as Error).message}`)
    }
  }

  const remoteItems = await storage.readIndex()
  const localById = new Map(localWorks.map((work) => [work.id, work]))
  const remoteById = new Map(remoteItems.map((item) => [item.id, item]))
  let indexChanged = false

  for (const work of localWorks) {
    const remote = remoteById.get(work.id)

    if (!remote) {
      differences.push({ kind: 'local-only', path: `works/${work.id}.md` })
      continue
    }

    if (remote.md !== work.md) {
      differences.push({ kind: 'changed', path: `works/${work.id}.md` })
    }

    if (JSON.stringify(remote) !== JSON.stringify(work.item)) {
      indexChanged = true
    }
  }

  for (const remote of remoteItems) {
    if (!localById.has(remote.id)) {
      differences.push({ kind: 'remote-only', path: remote.md })
    }
  }

  if (indexChanged) differences.push({ kind: 'works.json', path: 'works/works.json' })

  const localSitePath = join(fromDir, 'site.json')
  const localSite = existsSync(localSitePath) ? readFileSync(localSitePath, 'utf8') : null
  const remoteSite = await storage.getText(storage.siteKey)
  if (localSite !== remoteSite) differences.push({ kind: 'site.json', path: 'works/site.json' })

  const consistent = differences.length === 0

  if (json) {
    console.log(JSON.stringify({ ok: consistent, consistent, differences }, null, 2))
  } else if (consistent) {
    console.log('works/ 与远程一致')
  } else {
    console.log('本地 works/ 与远程不一致：')
    for (const item of differences) {
      const mark = item.kind === 'local-only' ? '+' : item.kind === 'remote-only' ? '-' : '~'
      console.log(`  ${mark} ${item.kind.padEnd(11)} ${item.path}`)
    }
    console.log('\n本地有改动 → 10coding-works publish；远程有新内容 → 10coding-works pull')
  }

  if (!consistent) process.exitCode = 1
}

export async function pullCommand(storage: WorksStorage, out: string | undefined, json: boolean): Promise<void> {
  const outDir = out ?? join(process.cwd(), 'works')
  const index = await storage.readIndex()

  mkdirSync(outDir, { recursive: true })
  let files = 0

  for (const item of index) {
    const key = storage.base ? `${storage.base}/${item.md}` : item.md
    const markdown = await storage.getText(key)
    if (markdown === null) continue

    writeFileSync(join(outDir, `${item.id}.md`), markdown)
    files += 1
  }

  const rawIndex = await storage.getText(storage.indexKey)
  if (rawIndex !== null) writeFileSync(join(outDir, 'works.json'), rawIndex)

  const rawSite = await storage.getText(storage.siteKey)
  if (rawSite !== null) writeFileSync(join(outDir, 'site.json'), rawSite)

  emit({ ok: true, dir: outDir, files }, json)
}

export async function syncOrPublishCommand(
  storage: WorksStorage,
  command: 'sync' | 'publish',
  from: string | undefined,
  prune: boolean,
  json: boolean,
): Promise<void> {
  const fromDir = from ?? join(process.cwd(), 'works')
  const localFiles = walkMarkdown(fromDir)
  const existing = new Set((await storage.listMarkdown()).map((item) => item.key))
  const works: LocalWork[] = []
  let uploaded = 0
  let skipped = 0
  let removed = 0

  for (const file of localFiles) {
    const rel = file.slice(fromDir.length + 1).replace(/\\/g, '/')
    if (rel.startsWith('assets/')) continue

    const work = readLocalWork(storage, file)
    works.push(work)

    if (existing.has(work.key)) {
      skipped += 1
      continue
    }

    await storage.putText(work.key, work.markdown)
    existing.add(work.key)
    uploaded += 1
  }

  if (command === 'publish') {
    const sitePath = join(fromDir, 'site.json')
    if (existsSync(sitePath)) {
      await storage.putText(storage.siteKey, readFileSync(sitePath, 'utf8'), 'application/json; charset=utf-8')
    }
  }

  await storage.writeIndex(works.map((work) => work.item))

  if (prune) {
    const referenced = new Set(works.map((work) => work.key))
    for (const entry of await storage.listAllMarkdown()) {
      if (referenced.has(entry.key)) continue
      await storage.deleteKey(entry.key)
      removed += 1
    }
  }

  emit({ ok: true, uploaded, skipped, removed, total: works.length }, json)
}


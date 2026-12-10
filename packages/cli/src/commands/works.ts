import type { ParsedArgs } from '../lib/args'
import { readLocalWork, rebuildIndex } from '../services/works'
import type { WorksStorage } from '../services/storage'
import { emit } from '../output/logger'

export async function listCommand(storage: WorksStorage, json: boolean): Promise<void> {
  const objects = await storage.listMarkdown()

  if (json) {
    console.log(JSON.stringify({ base: storage.base, objects }, null, 2))
    return
  }

  for (const item of objects) console.log(item.key)
  console.log(`\n共 ${objects.length} 个 md（${storage.mdPrefix}）`)
}

export async function getCommand(storage: WorksStorage, arg: string): Promise<void> {
  const index = await storage.readIndex()
  const item = index.find((entry) => entry.id === arg) ?? index.find((entry) => entry.md === arg)
  const key = item
    ? storage.base
      ? `${storage.base}/${item.md}`
      : item.md
    : resolveKey(storage, arg)

  const markdown = await storage.getText(key)
  if (markdown === null) throw new Error(`不存在：${arg}`)
  process.stdout.write(markdown)
}

export async function addOrSetCommand(
  storage: WorksStorage,
  command: 'add' | 'set',
  file: string,
  json: boolean,
): Promise<void> {
  const local = readLocalWork(storage, file)
  const index = await storage.readIndex()
  const exists = index.some((entry) => entry.id === local.id)

  if (command === 'add' && exists) throw new Error(`已存在：${local.id}（用 10coding-works set）`)
  if (command === 'set' && !exists) throw new Error(`不存在：${local.id}（用 10coding-works add）`)

  if ((await storage.getText(local.key)) === null) {
    await storage.putText(local.key, local.markdown)
  }

  await storage.writeIndex(
    command === 'add'
      ? [...index, local.item]
      : index.map((entry) => (entry.id === local.id ? local.item : entry)),
  )
  emit({ ok: true, id: local.id, md: local.md, action: command }, json)
}

export async function rmCommand(
  storage: WorksStorage,
  arg: string,
  force: boolean,
  json: boolean,
): Promise<void> {
  const index = await storage.readIndex()
  const item =
    index.find((entry) => entry.id === arg) ??
    index.find((entry) => entry.md === arg) ??
    index.find((entry) => entry.md === storage.publicKey(arg))

  if (!item) throw new Error(`作品不存在：${arg}`)

  if (!force) {
    console.log(`将删除 ${item.id}（${item.md}）。确认请加 --force`)
    return
  }

  const next = index.filter((entry) => entry !== item)
  if (!next.some((entry) => entry.md === item.md)) {
    await storage.deleteKey(storage.base ? `${storage.base}/${item.md}` : item.md)
  }

  await storage.writeIndex(next)
  emit({ ok: true, id: item.id, md: item.md, action: 'rm' }, json)
}

export async function indexCommand(storage: WorksStorage, json: boolean): Promise<void> {
  const items = await rebuildIndex(storage)
  emit({ ok: true, total: items.length }, json)
}

export function resolveKey(storage: WorksStorage, arg: string): string {
  const normalized = arg.replace(/^\/+/, '')

  if (normalized.startsWith(`${storage.base}/`)) return normalized
  if (storage.config.prefix && normalized.startsWith(`${storage.config.prefix}/`)) return normalized
  if (normalized.startsWith('works/')) return storage.keyFor(normalized)

  return storage.keyFor(normalized)
}

export function addFileArg(positional: string[], flags: ParsedArgs['flags']): string | undefined {
  return positional[0] ?? (typeof flags.file === 'string' ? flags.file : undefined)
}

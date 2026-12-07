import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { findRepoRoot } from './config'
import {
  assertId,
  assertTabs,
  ensureTrailingNewline,
  splitFrontmatter,
  toItem,
} from './markdown'
import { WorksStorage } from './storage'

interface ParsedArgs {
  command?: string
  positional: string[]
  flags: Record<string, string | true>
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = { positional: [], flags: {} }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? ''

    if (arg.startsWith('--')) {
      const [rawKey, rawValue] = arg.slice(2).split('=')
      const key = rawKey ?? ''

      if (rawValue !== undefined) {
        parsed.flags[key] = rawValue
      } else if (argv[index + 1] && !argv[index + 1]!.startsWith('--')) {
        parsed.flags[key] = argv[index + 1]!
        index += 1
      } else {
        parsed.flags[key] = true
      }
      continue
    }

    if (!parsed.command) parsed.command = arg
    else parsed.positional.push(arg)
  }

  return parsed
}

function readInput(flags: Record<string, string | true>): string {
  const file = flags.file

  if (typeof file === 'string' && file !== '-') return readFileSync(file, 'utf8')
  if (file === '-' || flags.stdin === true) return readFileSync(0, 'utf8')

  throw new Error('需要 --file <path> 或 --stdin')
}

function emit(value: unknown, json: boolean): void {
  console.log(json ? JSON.stringify(value, null, 2) : value)
}

export async function run(argv: string[]): Promise<void> {
  const { command, positional, flags } = parseArgs(argv)
  const json = flags.json === true
  const dryRun = flags['dry-run'] === true
  const storage = new WorksStorage(dryRun)

  switch (command) {
    case 'list': {
      const items = await storage.readIndex()
      if (json) {
        console.log(JSON.stringify({ total: items.length, items }, null, 2))
        return
      }
      for (const item of items) console.log(`${item.id}\t${item.order}\t${item.title}`)
      console.log(`\n共 ${items.length} 件`)
      return
    }

    case 'get': {
      const id = positional[0]
      if (!id) throw new Error('用法：works get <id>')

      const markdown = await storage.getText(storage.itemKey(assertId(id)))
      if (markdown === null) throw new Error(`作品不存在：${id}`)
      process.stdout.write(markdown)
      return
    }

    case 'add':
    case 'set': {
      const isAdd = command === 'add'
      const markdown = readInput(flags)
      const { frontmatter, body } = splitFrontmatter(markdown)
      const id = String(frontmatter.id ?? (isAdd ? flags.id : positional[0]) ?? '').trim()

      assertId(id)
      assertTabs(frontmatter, body)

      const index = await storage.readIndex()
      const exists = index.some((item) => item.id === id)

      if (isAdd && exists) throw new Error(`作品已存在：${id}（要用 works set）`)
      if (!isAdd && !exists) throw new Error(`作品不存在：${id}（要用 works add）`)

      const item = toItem({ ...frontmatter, id }, id)
      await storage.putText(storage.itemKey(id), ensureTrailingNewline(markdown))
      await storage.writeIndex(
        isAdd ? [...index, item] : index.map((entry) => (entry.id === id ? item : entry)),
      )

      emit({ ok: true, id, action: isAdd ? 'add' : 'set' }, json)
      return
    }

    case 'rm': {
      const id = positional[0]
      if (!id) throw new Error('用法：works rm <id>')

      const index = await storage.readIndex()
      if (!index.some((item) => item.id === id)) throw new Error(`作品不存在：${id}`)

      if (flags.force !== true) {
        console.log(`将删除 ${id}（md + 总表条目）。确认请加 --force`)
        return
      }

      await storage.writeIndex(index.filter((item) => item.id !== id))
      await storage.deleteKey(storage.itemKey(assertId(id)))
      emit({ ok: true, id, action: 'rm' }, json)
      return
    }

    case 'index': {
      const keys = await storage.listKeys(storage.itemsPrefix())
      const items = []

      for (const key of keys.filter((key) => key.endsWith('.md'))) {
        const id = key.slice(key.lastIndexOf('/') + 1, -3)
        const markdown = await storage.getText(key)
        if (markdown === null) continue
        const { frontmatter } = splitFrontmatter(markdown)
        items.push(toItem(frontmatter, id))
      }

      await storage.writeIndex(items)
      emit({ ok: true, total: items.length }, json)
      return
    }

    case 'pull': {
      const outDir = typeof flags.out === 'string' ? flags.out : join(findRepoRoot(), 'works')
      mkdirSync(join(outDir, 'items'), { recursive: true })

      const rawIndex = await storage.getText(storage.indexKey)
      if (rawIndex !== null) writeFileSync(join(outDir, 'index.json'), rawIndex)

      const keys = await storage.listKeys(storage.itemsPrefix())
      let files = 0

      for (const key of keys.filter((key) => key.endsWith('.md'))) {
        const markdown = await storage.getText(key)
        if (markdown === null) continue
        writeFileSync(join(outDir, 'items', key.slice(key.lastIndexOf('/') + 1)), markdown)
        files += 1
      }

      emit({ ok: true, dir: outDir, files }, json)
      return
    }

    case 'publish': {
      const fromDir = typeof flags.from === 'string' ? flags.from : join(findRepoRoot(), 'works')
      const itemsDir = join(fromDir, 'items')
      if (!existsSync(itemsDir)) throw new Error(`目录不存在：${itemsDir}`)

      const items = []
      const markdowns: { id: string; markdown: string }[] = []

      for (const file of readdirSync(itemsDir).filter((name) => name.endsWith('.md'))) {
        const id = file.slice(0, -3)
        const markdown = readFileSync(join(itemsDir, file), 'utf8')
        const { frontmatter, body } = splitFrontmatter(markdown)

        assertTabs(frontmatter, body)
        items.push(toItem({ ...frontmatter, id }, id))
        markdowns.push({ id, markdown })
      }

      for (const { id, markdown } of markdowns) {
        await storage.putText(storage.itemKey(id), markdown)
      }
      await storage.writeIndex(items)

      emit({ ok: true, total: items.length }, json)
      return
    }

    default:
      console.log(`作品 CLI（@collected-works/cli）

  works list [--json]
  works get <id>
  works add --file <md> [--id <id>]      # 或 --stdin
  works set <id> --file <md>             # 或 --stdin
  works rm <id> --force
  works index
  works pull [--out <dir>]
  works publish [--from <dir>]

通用：--dry-run  --json
`)
  }
}

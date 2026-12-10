import { readFileSync, statSync } from 'node:fs'
import { basename, relative, sep } from 'node:path'
import type { ParsedArgs } from '../lib/args'
import { walkFiles } from '../lib/walk'
import { assetContentType } from '../lib/mime'
import type { WorksStorage } from '../services/storage'
import { emit } from '../output/logger'

export async function assetCommand(
  storage: WorksStorage,
  positional: string[],
  flags: ParsedArgs['flags'],
  json: boolean,
): Promise<void> {
  const action = positional[0]

  if (action === 'list') {
    const assets = await storage.listAssets()
    if (json) {
      console.log(JSON.stringify({ prefix: storage.assetPrefix, assets }, null, 2))
      return
    }

    for (const item of assets) console.log(item.key)
    console.log(`\n共 ${assets.length} 个资源（${storage.assetPrefix}）`)
    return
  }

  if (action === 'upload') {
    const inputs = positional.slice(1)
    if (!inputs.length) throw new Error('用法：10coding-works asset upload <file|dir> [--as name] [--recursive]')

    const entries: { file: string; name: string }[] = []

    for (const input of inputs) {
      const stat = statSync(input)

      if (stat.isDirectory()) {
        if (flags.recursive !== true) throw new Error(`目录需要加 --recursive：${input}`)
        for (const file of walkFiles(input)) {
          entries.push({ file, name: relative(input, file).split(sep).join('/') })
        }
      } else {
        entries.push({ file: input, name: basename(input) })
      }
    }

    if (entries.length === 1 && typeof flags.as === 'string') entries[0]!.name = flags.as
    if (entries.length > 1 && typeof flags.as === 'string') throw new Error('--as 只能用于单个文件')

    const uploaded: string[] = []
    for (const entry of entries) {
      const key = storage.assetKey(entry.name)
      await storage.putObject(key, readFileSync(entry.file), assetContentType(entry.file))
      uploaded.push(storage.publicKey(key))
    }

    emit({ ok: true, uploaded, prefix: storage.assetPrefix }, json)
    return
  }

  if (action === 'rm') {
    const name = positional[1]
    if (!name) throw new Error('用法：10coding-works asset rm <name> --force')
    if (flags.force !== true) {
      console.log(`将删除 ${name}。确认请加 --force`)
      return
    }

    const key = name.startsWith(storage.assetPrefix) ? name : storage.assetKey(name)
    await storage.deleteKey(key)
    emit({ ok: true, key }, json)
    return
  }

  throw new Error('用法：10coding-works asset upload|list|rm')
}


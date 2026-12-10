import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ParsedArgs } from '../lib/args'
import { readInput } from '../lib/io'
import type { WorksStorage } from '../services/storage'
import { emit } from '../output/logger'

export async function siteCommand(
  storage: WorksStorage,
  positional: string[],
  flags: ParsedArgs['flags'],
  json: boolean,
): Promise<void> {
  const action = positional[0] ?? 'upload'
  const siteKey = storage.siteKey

  if (action === 'get' || action === 'download') {
    const text = await storage.getText(siteKey)
    if (text === null) throw new Error(`不存在：${siteKey}`)

    const out = typeof flags.out === 'string' ? flags.out : undefined
    if (out) {
      writeFileSync(out, text)
      emit({ ok: true, file: out }, json)
    } else {
      process.stdout.write(text)
    }
    return
  }

  if (action === 'upload' || action === 'set') {
    const defaultSite = join(process.cwd(), 'works', 'site.json')
    const file = positional[1] ?? (typeof flags.file === 'string' ? flags.file : defaultSite)
    const content = readInput(file)

    try {
      JSON.parse(content)
    } catch {
      throw new Error(`不是合法 JSON：${file}`)
    }

    await storage.putText(siteKey, content, 'application/json; charset=utf-8')
    emit({ ok: true, site: siteKey }, json)
    return
  }

  throw new Error('用法：10coding-works site upload [file.json] | 10coding-works site get [--out file]')
}


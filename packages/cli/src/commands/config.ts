import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { configPath, initConfig, maskedConfig, resetConfig, saveConfig, setConfigPath } from '../services/config'
import type { WorksStorage } from '../services/storage'
import { emit } from '../output/logger'
import type { ParsedArgs } from '../lib/args'

export function configCommand(
  storage: WorksStorage,
  positional: string[],
  flags: ParsedArgs['flags'],
  json: boolean,
): void {
  const action = positional[0]
  const fileArg = positional[1]

  if (fileArg && (fileArg.endsWith('.env') || fileArg.includes('/') || fileArg.includes('\\'))) {
    process.env.WORKS_CONFIG = setConfigPath(fileArg)
  }

  if (!action || action === 'get') {
    emit({ path: configPath(), config: maskedConfig(storage.config) }, json)
    return
  }

  if (action === 'path') {
    emit(configPath(), json)
    return
  }

  if (action === 'init') {
    const file = initConfig(flags.force === true)
    emit({ ok: true, path: file }, json)
    return
  }

  if (action === 'set') {
    const patch: Partial<Record<string, string | boolean>> = {}
    const map: Record<string, string> = {
      endpoint: 'endpoint',
      region: 'region',
      bucket: 'bucket',
      'access-key-id': 'accessKeyId',
      'secret-access-key': 'secretAccessKey',
      prefix: 'prefix',
      'force-path-style': 'forcePathStyle',
      'public-base': 'publicBase',
    }

    for (const [flag, key] of Object.entries(map)) {
      const value = flags[flag]
      if (value === undefined) continue
      patch[key] = flag === 'force-path-style' ? value === true || value === 'true' : String(value)
    }

    if (!Object.keys(patch).length) {
      if (!fileArg) {
        throw new Error('10coding-works config set 需要至少一个参数，如 --endpoint，或指定配置文件：10coding-works config set config.env')
      }

      if (!existsSync(configPath())) initConfig()
      emit({ ok: true, path: configPath() }, json)
      return
    }

    const file = saveConfig(patch as never)
    emit({ ok: true, path: file }, json)
    return
  }

  if (action === 'unset') {
    const file = resetConfig(positional.slice(1).filter((item) => !item.endsWith('.env')))
    emit({ ok: true, path: file }, json)
    return
  }

  throw new Error(`未知的 config 子命令：${action}`)
}

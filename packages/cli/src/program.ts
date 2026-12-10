import { parseArgs } from './lib/args'
import { WorksStorage } from './services/storage'
import { configCommand } from './commands/config'
import { workCommand } from './commands/work'
import { addOrSetCommand, addFileArg, getCommand, indexCommand, listCommand, rmCommand } from './commands/works'
import { checkCommand, pullCommand, syncOrPublishCommand } from './commands/sync'
import { assetCommand } from './commands/asset'
import { imageCommand } from './commands/image'
import { siteCommand } from './commands/site'

function help(): string {
  return `作品 CLI（10coding-works）

  10coding-works config [init|set|get|unset|path]
  10coding-works list [--json]                     # 原样列出 <prefix>/md/ 下的 md key
  10coding-works get <id|key>
  10coding-works work init [name]                  # 在当前目录 <name>.md 生成模板
  10coding-works add <file.md>                     # 上传到 <prefix>/md/<hash>.md
  10coding-works set <file.md>
  10coding-works rm <id|key> --force
  10coding-works index                             # 扫描远端 md，重建 works.json
  10coding-works check [--from <dir>] [--json]     # 比较本地 works/ 与远端是否一致
  10coding-works pull [--out <dir>]                # 下载 md + works.json + site.json（默认 ./works）
  10coding-works sync [--from <dir>] [--prune]     # 只传改动；--prune 删除远端多余 md
  10coding-works publish [--from <dir>]            # 全量上传 + 重建 works.json
  10coding-works image upload <file.md...>         # 把 md 里的本地图片转存到 <prefix>/assets/<hash>
  10coding-works asset upload <file|dir>           # 上传资源到 <prefix>/assets/
  10coding-works asset list                        # 列出 assets/
  10coding-works asset rm <name> --force           # 删除资源
  10coding-works site upload [file.json]           # 上传站点配置到 <prefix>/site.json
  10coding-works site get [--out file]             # 下载站点配置

通用：--dry-run  --json
`
}

export async function run(argv: string[]): Promise<void> {
  const { command, positional, flags } = parseArgs(argv)
  const json = flags.json === true
  const dryRun = flags['dry-run'] === true

  if (command === 'config') {
    configCommand(new WorksStorage(dryRun), positional, flags, json)
    return
  }

  const storage = new WorksStorage(dryRun)

  switch (command) {
    case 'list':
      await listCommand(storage, json)
      return

    case 'get': {
      const arg = positional[0]
      if (!arg) throw new Error('用法：10coding-works get <id|key>')
      await getCommand(storage, arg)
      return
    }

    case 'add':
    case 'set': {
      const file = addFileArg(positional, flags)
      if (!file) throw new Error('用法：10coding-works add <file.md>')
      await addOrSetCommand(storage, command, file, json)
      return
    }

    case 'rm': {
      const arg = positional[0]
      if (!arg) throw new Error('用法：10coding-works rm <id> --force')
      await rmCommand(storage, arg, flags.force === true, json)
      return
    }

    case 'index':
      await indexCommand(storage, json)
      return

    case 'check':
      await checkCommand(storage, typeof flags.from === 'string' ? flags.from : undefined, json)
      return

    case 'pull':
      await pullCommand(storage, typeof flags.out === 'string' ? flags.out : undefined, json)
      return

    case 'sync':
    case 'publish':
      await syncOrPublishCommand(
        storage,
        command,
        typeof flags.from === 'string' ? flags.from : undefined,
        flags.prune === true,
        json,
      )
      return

    case 'site':
      await siteCommand(storage, positional, flags, json)
      return

    case 'asset':
      await assetCommand(storage, positional, flags, json)
      return

    case 'image':
      await imageCommand(storage, positional, flags, json, dryRun)
      return

    case 'work':
      workCommand(positional, flags, json)
      return

    default:
      console.log(help())
  }
}

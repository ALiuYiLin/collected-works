import { cac } from 'cac'
import { WorksStorage } from './services/storage'
import type { CliFlags } from './types'
import { configCommand } from './commands/config'
import { workCommand } from './commands/work'
import { addOrSetCommand, getCommand, indexCommand, listCommand, rmCommand } from './commands/works'
import { checkCommand, pullCommand, syncOrPublishCommand } from './commands/sync'
import { assetCommand } from './commands/asset'
import { imageCommand } from './commands/image'
import { siteCommand } from './commands/site'

function toFlags(options: Record<string, unknown>): CliFlags {
  const flags: CliFlags = {}

  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === false) continue
    const dashed = key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)
    flags[dashed] = value === true ? true : String(value)
  }

  return flags
}

function storageFor(options: Record<string, unknown>): WorksStorage {
  return new WorksStorage(Boolean(options.dryRun))
}

export async function run(argv: string[]): Promise<void> {
  const cli = cac('10coding-works')

  const output = (cmd: ReturnType<typeof cli.command>) => cmd.option('--json', 'JSON 输出').option('--dry-run', '只打印不写入')

  cli
    .command('config [action] [...args]', '配置：init/set/get/unset/path')
    .option('--endpoint <value>', 'S3 endpoint')
    .option('--region <value>', '区域')
    .option('--bucket <value>', 'Bucket')
    .option('--access-key-id <value>', 'AccessKey ID')
    .option('--secret-access-key <value>', 'AccessKey Secret')
    .option('--prefix <value>', '对象前缀')
    .option('--public-base <value>', '数据根公开地址')
    .option('--force-path-style [value]', 'path-style')
    .option('--force', '覆盖已有配置')
    .option('--json', 'JSON 输出')
    .action((action: string | undefined, args: string[], options: Record<string, unknown>) => {
      const flags = toFlags(options)
      const positional = [action, ...args].filter((value): value is string => Boolean(value))
      configCommand(storageFor(options), positional, flags, options.json === true)
    })

  output(cli.command('list', '列出 md')).action(async (options: Record<string, unknown>) => {
    await listCommand(storageFor(options), options.json === true)
  })

  output(cli.command('get <id>', '输出 md 原文')).action(
    async (id: string, options: Record<string, unknown>) => {
      await getCommand(storageFor(options), id)
    },
  )

  cli
    .command('work <action> [name]', '作品模板：init')
    .option('--out <file>', '输出文件')
    .option('--stdout', '只打印')
    .option('--force', '覆盖')
    .option('--json', 'JSON 输出')
    .action((action: string, name: string | undefined, options: Record<string, unknown>) => {
      const flags = toFlags(options)
      const positional = [action, name].filter((value): value is string => Boolean(value))
      workCommand(positional, flags, options.json === true)
    })

  output(cli.command('add <file>', '上传新作品')).option('--file <file>', '文件').action(
    async (file: string, options: Record<string, unknown>) => {
      await addOrSetCommand(storageFor(options), 'add', file, options.json === true)
    },
  )

  output(cli.command('set <file>', '覆盖已有作品')).option('--file <file>', '文件').action(
    async (file: string, options: Record<string, unknown>) => {
      await addOrSetCommand(storageFor(options), 'set', file, options.json === true)
    },
  )

  output(cli.command('rm <id>', '删除作品')).option('--force', '确认删除').action(
    async (id: string, options: Record<string, unknown>) => {
      await rmCommand(storageFor(options), id, Boolean(options.force), options.json === true)
    },
  )

  output(cli.command('index', '重建 works.json')).action(async (options: Record<string, unknown>) => {
    await indexCommand(storageFor(options), options.json === true)
  })

  output(cli.command('check', '比较本地与远端')).option('--from <dir>', '本地目录').action(
    async (options: Record<string, unknown>) => {
      await checkCommand(storageFor(options), asString(options.from), options.json === true)
    },
  )

  output(cli.command('pull', '下载远端内容')).option('--out <dir>', '输出目录').action(
    async (options: Record<string, unknown>) => {
      await pullCommand(storageFor(options), asString(options.out), options.json === true)
    },
  )

  output(cli.command('sync', '只传改动')).option('--from <dir>', '本地目录').option('--prune', '删除远端多余 md').action(
    async (options: Record<string, unknown>) => {
      await syncOrPublishCommand(storageFor(options), 'sync', asString(options.from), Boolean(options.prune), options.json === true)
    },
  )

  output(cli.command('publish', '全量上传')).option('--from <dir>', '本地目录').option('--prune', '删除远端多余 md').action(
    async (options: Record<string, unknown>) => {
      await syncOrPublishCommand(storageFor(options), 'publish', asString(options.from), Boolean(options.prune), options.json === true)
    },
  )

  output(cli.command('asset <action> [...inputs]', '资源：upload/list/rm'))
    .option('--as <name>', '重命名')
    .option('--recursive', '递归目录')
    .option('--force', '确认删除')
    .action(async (action: string, inputs: string[], options: Record<string, unknown>) => {
      await assetCommand(storageFor(options), [action, ...inputs], toFlags(options), options.json === true)
    })

  output(cli.command('image <action> [...files]', 'md 图片转存'))
    .option('--base <url>', '公开地址')
    .action(async (action: string, files: string[], options: Record<string, unknown>) => {
      await imageCommand(storageFor(options), [action, ...files], toFlags(options), options.json === true, Boolean(options.dryRun))
    })

  output(cli.command('site <action> [file]', '站点配置：upload/get'))
    .option('--out <file>', '输出文件')
    .option('--file <file>', '输入文件')
    .action(async (action: string, file: string | undefined, options: Record<string, unknown>) => {
      const positional = [action, file].filter((value): value is string => Boolean(value))
      await siteCommand(storageFor(options), positional, toFlags(options), options.json === true)
    })

  cli.help()

  if (!argv.length) {
    cli.outputHelp()
    return
  }

  cli.parse(['node', '10coding-works', ...argv], { run: false })
  await cli.runMatchedCommand()
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

export type { CliFlags }

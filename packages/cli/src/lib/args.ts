export interface ParsedArgs {
  command?: string
  positional: string[]
  flags: Record<string, string | true>
}

export function parseArgs(argv: string[]): ParsedArgs {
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

import { readdirSync } from 'node:fs'
import { join } from 'node:path'

export function walkFiles(dir: string): string[] {
  const out: string[] = []

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(full))
    else out.push(full)
  }

  return out
}

export function walkMarkdown(dir: string): string[] {
  return walkFiles(dir).filter((file) => file.endsWith('.md'))
}

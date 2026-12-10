import { readFileSync } from 'node:fs'

export function readInput(path: string): string {
  if (path === '-') return readFileSync(0, 'utf8')
  return readFileSync(path, 'utf8')
}

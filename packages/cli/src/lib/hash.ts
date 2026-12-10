import { createHash } from 'node:crypto'

export function sha16(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 16)
}

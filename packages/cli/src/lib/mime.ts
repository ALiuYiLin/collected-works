import { extname } from 'node:path'

const ASSET_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
}

export function assetContentType(file: string): string {
  return ASSET_MIME[extname(file).toLowerCase()] ?? 'application/octet-stream'
}

export function imageExt(file: string): string {
  const ext = extname(file).toLowerCase()
  return ext || '.img'
}

export function isRemoteImage(src: string): boolean {
  return /^(?:https?:)?\/\//i.test(src) || /^data:/i.test(src) || /^#/i.test(src) || /^mailto:/i.test(src)
}

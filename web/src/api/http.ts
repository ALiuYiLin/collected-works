const baseUrl = import.meta.env.DEV
  ? ''
  : (import.meta.env.VITE_WORKS_BASE_URL ?? '').replace(/\/+$/, '')

export function dataBaseUrl(): string {
  return baseUrl
}

export async function fetchText(path: string): Promise<string> {
  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}：${path}`)
  return response.text()
}

export async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`HTTP ${response.status}：${path}`)
  return (await response.json()) as T
}

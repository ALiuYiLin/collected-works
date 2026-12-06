/** 内容 hash 作缓存 key：同一段 md 只编译一次。 */
export async function hashSource(source: string): Promise<string> {
  const data = new TextEncoder().encode(source)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16)
}

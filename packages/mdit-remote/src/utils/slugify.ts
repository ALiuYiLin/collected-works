/**
 * 生成标题锚点用的 slug（与 mdit-render 的 anchor 规则保持一致）：
 * 小写、去标点、空格转 `-`，保留中文。
 */
export function slugify(text: string): string {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g, '')
    .replace(/\s+/g, '-')
}

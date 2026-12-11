import { onBeforeUnmount, onMounted } from 'vue'

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // 继续走 fallback
    }
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()

  try {
    return document.execCommand('copy')
  } finally {
    textarea.remove()
  }
}

/** 代码块复制按钮：事件委托，兼容 v-html 渲染出来的内容 */
export function useCodeCopy(): void {
  const onClick = async (event: MouseEvent) => {
    const target = event.target
    if (!(target instanceof Element)) return

    const button = target.closest<HTMLButtonElement>('button.copy')
    if (!button) return

    const wrapper = button.closest('div[class*="language-"]')
    const pre = wrapper?.querySelector('pre')
    if (!pre) return

    const clone = pre.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.line-number').forEach((node) => node.remove())

    const ok = await copyText(clone.textContent ?? '')
    if (!ok) return

    button.classList.add('copied')
    window.setTimeout(() => button.classList.remove('copied'), 1500)
  }

  onMounted(() => document.addEventListener('click', onClick))
  onBeforeUnmount(() => document.removeEventListener('click', onClick))
}

import { onMounted, ref } from 'vue'

const STORAGE_KEY = 'vw-theme'
const isDark = ref(false)

export function useThemeMode() {
  function apply(dark: boolean) {
    isDark.value = dark
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark)
    }
  }

  onMounted(() => {
    apply(document.documentElement.classList.contains('dark'))
  })

  function toggle() {
    const next = !document.documentElement.classList.contains('dark')
    localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
    apply(next)
  }

  return { isDark, toggle }
}

export function themeBoot(): void {
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'dark') {
      document.documentElement.classList.add('dark')
    }
  } catch {
    // localStorage 不可用时忽略
  }
}

/** 首屏前置脚本：在样式生效前恢复深色，避免闪白。 */
export const themeBootScript = `(() => { try { if (localStorage.getItem('${STORAGE_KEY}') === 'dark') document.documentElement.classList.add('dark') } catch (e) {} })()`

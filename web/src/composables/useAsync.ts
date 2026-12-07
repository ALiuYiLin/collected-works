import { onMounted, ref, type Ref } from 'vue'

/** 简化版 useAsyncData：组件挂载后取一次数据 */
export function useAsync<T>(
  _key: string,
  fetcher: () => Promise<T>,
  options: { default?: () => T } = {},
): { data: Ref<T | null>; error: Ref<unknown>; pending: Ref<boolean> } {
  const data = ref(options.default ? options.default() : null) as Ref<T | null>
  const error = ref<unknown>(null)
  const pending = ref(true)

  onMounted(async () => {
    try {
      data.value = await fetcher()
    } catch (reason) {
      error.value = reason
    } finally {
      pending.value = false
    }
  })

  return { data, error, pending }
}

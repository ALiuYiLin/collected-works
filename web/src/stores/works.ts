import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Work, WorkDetailPayload } from '@/types/work'
import { fetchWorkDetail, fetchWorksIndex } from '@/utils/works-client'

export const useWorksStore = defineStore('works', () => {
  const items = ref<Work[]>([])
  const listLoaded = ref(false)
  const listLoading = ref(false)
  const listError = ref('')

  const current = ref<WorkDetailPayload | null>(null)
  const currentId = ref('')
  const currentLoading = ref(false)
  const currentError = ref('')

  const stage = computed(() => items.value.filter((item) => item.catalog === 'work'))

  const featured = computed(() =>
    [...items.value]
      .filter((item) => item.featured != null)
      .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0)),
  )

  async function loadList(force = false): Promise<void> {
    if (listLoaded.value && !force) return

    listLoading.value = true
    listError.value = ''

    try {
      const data = await fetchWorksIndex()
      items.value = data.items
      listLoaded.value = true
    } catch (error) {
      listError.value = error instanceof Error ? error.message : String(error)
    } finally {
      listLoading.value = false
    }
  }

  async function loadWork(id: string): Promise<void> {
    currentId.value = id
    currentError.value = ''

    if (current.value?.id === id) return

    current.value = null
    currentLoading.value = true

    try {
      current.value = await fetchWorkDetail(id)
    } catch (error) {
      currentError.value = error instanceof Error ? error.message : String(error)
      current.value = null
    } finally {
      currentLoading.value = false
    }
  }

  function clearCurrent(): void {
    current.value = null
    currentId.value = ''
    currentError.value = ''
  }

  return {
    items,
    listLoaded,
    listLoading,
    listError,
    current,
    currentId,
    currentLoading,
    currentError,
    stage,
    featured,
    loadList,
    loadWork,
    clearCurrent,
  }
})

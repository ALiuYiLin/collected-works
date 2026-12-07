import type { WorkDetailPayload, WorksResponse } from '@/types/work'
import { useAsync } from '@/composables/useAsync'
import { fetchWorksIndex, fetchWorkDetail } from '@/utils/works-client'

export function useWorksList() {
  return useAsync<WorksResponse>('works-index', fetchWorksIndex, {
    default: () => ({ total: 0, items: [] }),
  })
}

export function useWorkDetail(id: string) {
  return useAsync<WorkDetailPayload>(`work-${id}`, () => fetchWorkDetail(id))
}

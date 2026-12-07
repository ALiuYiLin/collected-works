import type { WorkDetailPayload, WorksResponse } from '#shared/types/work'
import { fetchWorksIndex, fetchWorkDetail } from '~/utils/works-client'

export function useWorksList() {
  return useAsyncData<WorksResponse>('works-index', fetchWorksIndex, {
    default: () => ({ total: 0, items: [] }),
  })
}

export function useWorkDetail(id: string) {
  return useAsyncData<WorkDetailPayload>(`work-${id}`, () => fetchWorkDetail(id))
}

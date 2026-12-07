<script setup lang="ts">
import DetailChrome from '~/components/DetailChrome.vue'
import { computed } from 'vue'
import type { WorkDetailPayload } from '#shared/types/work'

const route = useRoute()
const { data: work } = await useFetch<WorkDetailPayload>(() => `/api/works/${route.params.id}`)

if (!work.value) {
  throw createError({ statusCode: 404, statusMessage: '作品不存在', fatal: true })
}

const item = computed(() => work.value as WorkDetailPayload)

useHead({
  title: () => `${item.value.title} · Collected Works`,
  meta: [{ name: 'description', content: () => item.value.summary }],
})
</script>

<template>
  <DetailChrome :work="item" />
</template>

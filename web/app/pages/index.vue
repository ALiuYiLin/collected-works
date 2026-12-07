<script setup lang="ts">
import HomePage from '~/components/HomePage.vue'
import type { WorksResponse } from '#shared/types/work'

const { data } = await useFetch<WorksResponse>('/api/works')

useHead({
  title: 'Collected Works',
  meta: [
    {
      name: 'description',
      content: '作品目录：产品、设计、写作与实验，数据来自 /api/works。',
    },
  ],
})
</script>

<template>
  <HomePage :works="data?.items ?? []" />
</template>

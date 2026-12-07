<script setup lang="ts">
import HomePage from '~/components/HomePage.vue'
const { data } = await useWorksList()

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

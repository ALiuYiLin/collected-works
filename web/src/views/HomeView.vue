<script setup lang="ts">
import HomePage from '@/components/HomePage.vue'
import { useHead } from '@/utils/head'
import { useWorksList } from '@/composables/useWorks'
const { data } = useWorksList()

useHead({
  title: 'Collected Works',
  description: '作品目录：产品、设计、写作与实验，数据来自 OSS 上的 markdown。',
})
</script>

<template>
  <HomePage :works="data?.items ?? []" />
</template>

<script setup lang="ts">
import CatalogPage from '@/components/CatalogPage.vue'
import { useHead } from '@/utils/head'
import { useWorksList } from '@/composables/useWorks'
const { data } = useWorksList()

useHead({
  title: '全部作品 · Collected Works',
  description: '按分类、标签与关键词筛选全部作品。',
})
</script>

<template>
  <CatalogPage :items="data?.items ?? []" />
</template>

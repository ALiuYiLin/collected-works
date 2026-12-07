<script setup lang="ts">
import CatalogPage from '~/components/CatalogPage.vue'
const { data } = await useWorksList()

useHead({
  title: '全部作品 · Collected Works',
  meta: [{ name: 'description', content: '按分类、标签与关键词筛选全部作品。' }],
})
</script>

<template>
  <CatalogPage :items="data?.items ?? []" />
</template>

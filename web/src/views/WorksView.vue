<script setup lang="ts">
import CatalogPage from '@/components/CatalogPage.vue'
import { useHead } from '@/composables/useHead'
import { useWorksStore } from '@/stores/works'

const store = useWorksStore()
void store.loadList()

useHead({
  title: '全部作品 · 10coding works',
  description: '按分类、标签与关键词筛选全部作品。',
})
</script>

<template>
  <CatalogPage />
</template>

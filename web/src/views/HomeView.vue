<script setup lang="ts">
import HomePage from '@/components/HomePage.vue'
import { useHead } from '@/composables/useHead'
import { useWorksStore } from '@/stores/works'

const store = useWorksStore()
void store.loadList()

useHead({
  title: '10coding works',
  description: '作品目录：产品、设计、写作与实验，数据来自 OSS 上的 markdown。',
})
</script>

<template>
  <HomePage />
</template>

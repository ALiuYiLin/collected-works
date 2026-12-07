<script setup lang="ts">
import DetailChrome from '@/components/DetailChrome.vue'
import NotFound from '@/components/NotFound.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@/utils/head'
import { useWorkDetail } from '@/composables/useWorks'

const route = useRoute()
const id = String(route.params.id ?? '')
const { data: work } = useWorkDetail(id)

const item = computed(() => work.value)

useHead({
  title: () => (item.value ? `${item.value.title} · Collected Works` : '作品不存在 · Collected Works'),
  description: () => item.value?.summary ?? '',
})
</script>

<template>
  <DetailChrome v-if="item" :work="item" />
  <NotFound v-else />
</template>

<script setup lang="ts">
import DetailChrome from '@/components/DetailChrome.vue'
import NotFound from '@/components/NotFound.vue'
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@/composables/useHead'
import { useWorksStore } from '@/stores/works'

const route = useRoute()
const store = useWorksStore()

watch(
  () => route.params.id,
  (id) => {
    const workId = String(id ?? '')
    if (workId) void store.loadWork(workId)
  },
  { immediate: true },
)

const item = computed(() => store.current)

useHead({
  title: () => (item.value ? `${item.value.title} · 10coding works` : '作品不存在 · 10coding works'),
  description: () => item.value?.summary ?? '',
})
</script>

<template>
  <DetailChrome v-if="item" />
  <NotFound v-else-if="!store.currentLoading" />
</template>

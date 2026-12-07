<script setup lang="ts">
import type { NuxtError } from '#app'
import NotFound from '~/components/NotFound.vue'

defineProps<{ error: NuxtError }>()

useHead({ title: '页面不存在 · Collected Works' })
</script>

<template>
  <div class="vw-app">
    <main id="main">
      <NotFound />
    </main>
  </div>
</template>

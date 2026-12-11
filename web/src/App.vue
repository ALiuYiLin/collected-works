<script setup lang="ts">
import SiteFooter from '@/components/SiteFooter.vue'
import { useCodeCopy } from '@/composables/useCodeCopy'
import SiteHeader from '@/components/SiteHeader.vue'

useCodeCopy()
</script>

<template>
  <div class="vw-app">
    <SiteHeader />
    <main id="main">
      <RouterView />
    </main>
    <SiteFooter />
  </div>
</template>

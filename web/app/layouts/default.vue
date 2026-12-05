<script setup lang="ts">
useHead({
  script: [{ key: 'vw-theme-boot', innerHTML: themeBootScript }],
})
</script>

<template>
  <div class="vw-app">
    <a class="vw-skip" href="#main">跳到内容</a>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

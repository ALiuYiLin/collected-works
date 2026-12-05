<template>
  <main
    class="flex min-h-screen flex-col items-center justify-center gap-6 bg-zinc-50 p-8 dark:bg-black"
  >
    <h1 class="text-4xl font-semibold tracking-tight text-black dark:text-zinc-50">
      Collected Works
    </h1>
    <p class="max-w-md text-center text-lg leading-8 text-zinc-600 dark:text-zinc-400">
      Nuxt 4 + TypeScript + Tailwind CSS，首屏由服务端渲染（SSR）。
    </p>
    <code class="rounded bg-black/[.06] px-2 py-1 font-mono text-sm dark:bg-white/[.08]">
      app/pages/index.vue
    </code>
  </main>
</template>

<script setup lang="ts">
useHead({
  title: 'Collected Works',
  meta: [
    {
      name: 'description',
      content: 'Collected works — built with Nuxt, TypeScript and Tailwind CSS',
    },
  ],
})
</script>

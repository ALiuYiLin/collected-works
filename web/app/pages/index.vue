<script setup lang="ts">
import type { WorksResponse } from '#shared/types/work'

useHead({
  title: 'Collected Works',
  meta: [
    {
      name: 'description',
      content: 'Collected works — built with Nuxt, TypeScript and Tailwind CSS',
    },
  ],
})

// 服务端渲染时就会取一次数据，HTML 里直接带作品列表
const { data, status, error, refresh } = await useFetch<WorksResponse>('/api/works')

const works = computed(() => data.value?.items ?? [])
</script>

<template>
  <main class="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-10 px-6 py-16">
    <header class="flex flex-col gap-3">
      <h1 class="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Collected Works
      </h1>
      <p class="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
        Nuxt 4 + TypeScript + Tailwind CSS。作品列表来自
        <code class="rounded bg-black/[.06] px-1.5 py-0.5 font-mono text-sm dark:bg-white/[.08]">
          GET /api/works
        </code>
        ，首屏由服务端渲染。
      </p>
    </header>

    <p v-if="error" class="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
      加载作品失败：{{ error.message }}
      <button class="ml-2 underline" type="button" @click="refresh()">重试</button>
    </p>

    <ul v-else-if="status === 'pending'" class="grid gap-4 sm:grid-cols-2">
      <li
        v-for="n in 4"
        :key="n"
        class="h-36 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900"
      />
    </ul>

    <ul v-else class="grid gap-4 sm:grid-cols-2">
      <li
        v-for="work in works"
        :key="work.id"
        class="flex flex-col gap-3 rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
      >
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            <a
              v-if="work.url"
              :href="work.url"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:underline"
            >
              {{ work.title }}
            </a>
            <template v-else>{{ work.title }}</template>
          </h2>
          <span class="shrink-0 font-mono text-sm text-zinc-500">{{ work.year }}</span>
        </div>

        <p class="text-sm leading-6 text-zinc-600 dark:text-zinc-400">{{ work.summary }}</p>

        <div class="mt-auto flex flex-wrap items-center gap-2">
          <span
            class="rounded-full bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            {{ work.category }}
          </span>
          <span
            v-for="tag in work.tags"
            :key="tag"
            class="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400"
          >
            {{ tag }}
          </span>
        </div>
      </li>
    </ul>

    <footer class="text-sm text-zinc-500">
      共 {{ data?.total ?? 0 }} 件作品
    </footer>
  </main>
</template>

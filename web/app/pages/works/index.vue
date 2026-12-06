<script setup lang="ts">
import { ProductCard } from '@collected-works/mdit-remote'
import { computed, ref, watch } from 'vue'
import { NuxtLink } from '#components'
import type { WorksResponse } from '#shared/types/work'

useHead({
  title: '全部作品 · Collected Works',
  meta: [{ name: 'description', content: '按分类、标签与关键词筛选全部作品。' }],
})

const { data } = await useFetch<WorksResponse>('/api/works')

const pool = computed(() => data.value?.items ?? [])
const query = ref('')
const category = ref('所有作品')
const tag = ref('全部标签')

const categories = computed(() => [
  '所有作品',
  ...Array.from(new Set(pool.value.map((item) => item.category).filter(Boolean))),
])

const inCategory = computed(() =>
  pool.value.filter((item) => category.value === '所有作品' || item.category === category.value),
)

const tags = computed(() => {
  const names = new Set<string>()
  for (const item of inCategory.value) {
    for (const t of item.tags) {
      const name = String(t).trim()
      if (name) names.add(name)
    }
  }
  return ['全部标签', ...Array.from(names).sort((a, b) => a.localeCompare(b, 'zh'))]
})

watch(category, () => {
  if (tag.value !== '全部标签' && !tags.value.includes(tag.value)) {
    tag.value = '全部标签'
  }
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return inCategory.value.filter((item) => {
    if (tag.value !== '全部标签' && !item.tags.includes(tag.value)) return false
    if (!q) return true
    const haystack = [item.title, item.summary, item.category, ...item.tags].join(' ').toLowerCase()
    return haystack.includes(q)
  })
})
</script>

<template>
  <div class="vw-container" style="padding-bottom: 48px">
    <header class="vw-page-intro">
      <p class="vw-crumb">
        <NuxtLink to="/">首页</NuxtLink>
        <span> / 目录</span>
      </p>
      <h1>全部作品</h1>
      <p class="vw-lede">共 {{ pool.length }} 件，数据来自 GET /api/works。</p>
    </header>
    <div class="vw-filters">
      <input v-model="query" class="vw-input" type="search" placeholder="搜索名称、标签" >
      <div class="vw-filter-rows">
        <div class="vw-cats">
          <button
            v-for="item in categories"
            :key="item"
            class="vw-btn vw-btn--round"
            :class="item === category ? 'vw-btn--primary' : ''"
            type="button"
            @click="category = item"
          >
            {{ item }}
          </button>
        </div>
        <div v-if="tags.length > 1" class="vw-cats vw-tags-filter">
          <button
            v-for="item in tags"
            :key="item"
            class="vw-btn vw-btn--round"
            :class="item === tag ? 'vw-btn--primary' : ''"
            type="button"
            @click="tag = item"
          >
            {{ item }}
          </button>
        </div>
      </div>
    </div>
    <div v-if="filtered.length" class="vw-grid">
      <ProductCard v-for="item in filtered" :key="item.id" :link-component="NuxtLink" :item="item" />
    </div>
    <p v-else class="vw-empty">没有符合的条目，换个词、分类或标签试试。</p>
  </div>
</template>

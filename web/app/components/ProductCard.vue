<script setup lang="ts">
import type { Work } from '#shared/types/work'

withDefaults(
  defineProps<{
    item: Work
    variant?: 'full' | 'mini'
  }>(),
  { variant: 'full' },
)
</script>

<template>
  <NuxtLink
    v-if="variant === 'mini'"
    class="vw-mini"
    :to="item.url"
    :aria-label="item.title"
  >
    <CoverArt
      :title="item.title"
      :caption="item.category"
      :accent="item.accent"
      :cover="item.cover"
      :icon="item.icon"
    />
    <div class="vw-mini-body">
      <div class="vw-mini-kicker">
        <span>{{ item.category }}</span>
        <span v-if="item.recommend" class="vw-recommend">案例推荐</span>
      </div>
      <h3>{{ item.title }}</h3>
      <p class="vw-clamp">{{ item.summary }}</p>
      <PlatformBadges :platforms="item.platforms" />
    </div>
  </NuxtLink>

  <NuxtLink
    v-else
    class="vw-card"
    :to="item.url"
    :aria-label="item.title"
  >
    <CoverArt
      :title="item.title"
      :caption="item.category"
      :accent="item.accent"
      :cover="item.cover"
      :icon="item.icon"
    />
    <div class="vw-card-body">
      <div class="vw-card-kicker">
        <span>{{ item.category }}</span>
        <span v-if="item.recommend" class="vw-recommend">✦ 案例推荐</span>
      </div>
      <h3>{{ item.title }}</h3>
      <p class="vw-clamp">{{ item.summary }}</p>
      <PlatformBadges :platforms="item.platforms" />
      <div v-if="item.tags.length" class="vw-tags">
        <span v-for="tag in item.tags" :key="tag" class="vw-tag">{{ tag }}</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import type { Work } from '#shared/types/work'
import CoverArt from './CoverArt.vue'
import PlatformBadges from './PlatformBadges.vue'

const props = withDefaults(
  defineProps<{
    item: Work
    variant?: 'full' | 'mini'
    /** 链接用组件：默认原生 <a>；Nuxt 站点可传 'NuxtLink' 保留客户端跳转 */
    linkComponent?: Component | string
  }>(),
  { variant: 'full', linkComponent: 'a' },
)

const linkProps = computed(() =>
  props.linkComponent === 'a' ? { href: props.item.url } : { to: props.item.url },
)
</script>

<template>
  <component
    :is="linkComponent"
    v-if="variant === 'mini'"
    v-bind="linkProps"
    class="vw-mini"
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
  </component>

  <component
    :is="linkComponent"
    v-else
    v-bind="linkProps"
    class="vw-card"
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
      <div v-if="item.tags?.length" class="vw-tags">
        <span v-for="tag in item.tags" :key="tag" class="vw-tag">{{ tag }}</span>
      </div>
    </div>
  </component>
</template>

<style>
.vw-card,
.vw-mini {
  background: var(--vw-card);
  border: 1px solid var(--vw-border);
  border-radius: 16px;
}



.vw-card,
.vw-mini {
  display: flex;
  flex-direction: column;
  height: 100%;
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 20px -12px rgba(16, 24, 40, 0.22);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}



html.dark .vw-card,
html.dark .vw-mini {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28), 0 10px 24px -14px rgba(0, 0, 0, 0.55);
}



.vw-card:hover,
.vw-mini:hover,
.vw-card:focus-visible,
.vw-mini:focus-visible {
  transform: translateY(-3px);
  box-shadow: var(--vw-shadow);
  border-color: color-mix(in srgb, var(--vw-primary) 45%, var(--vw-border));
  outline: none;
}
</style>

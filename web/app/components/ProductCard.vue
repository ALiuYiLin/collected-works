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
.vw-card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 14px 16px 16px;
  min-height: 0;
}

.vw-mini-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px 12px 10px;
  min-height: 0;
}

.vw-card-kicker,
.vw-mini-kicker {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  color: var(--vw-muted);
  font-size: 12px;
}

.vw-recommend {
  color: var(--vw-primary);
  font-weight: 750;
}

.vw-card h3,
.vw-mini h3 {
  margin: 6px 0 0;
  font-size: 18px;
  line-height: 1.35;
  letter-spacing: -0.02em;
  font-weight: 800;
}

.vw-card:hover h3,
.vw-mini:hover h3 {
  color: var(--vw-primary-strong);
}

.vw-clamp {
  margin: 8px 0 0;
  color: var(--vw-muted);
  font-size: 13.5px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.vw-mini .vw-clamp {
  margin-top: 6px;
  font-size: 12.5px;
}

.vw-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 12px;
}
</style>

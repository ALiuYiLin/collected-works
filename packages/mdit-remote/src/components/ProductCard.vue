<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import type { RemoteWork } from '../remote-types'
import CoverArt from './CoverArt.vue'
import PlatformBadges from './PlatformBadges.vue'

const props = withDefaults(
  defineProps<{
    item: RemoteWork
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

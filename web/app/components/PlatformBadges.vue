<script setup lang="ts">
import { computed } from 'vue'
import type { PlatformInput } from '#shared/types/work'
import { resolvePlatforms } from '~/utils/platforms'

const props = defineProps<{
  platforms?: PlatformInput[]
}>()

const badges = computed(() => resolvePlatforms(props.platforms))
</script>

<template>
  <div v-if="badges.length" class="vw-platforms">
    <span v-for="(item, index) in badges" :key="`${item.key}-${item.label}-${index}`">
      <img
        v-if="item.src"
        class="vw-platform-icon"
        :src="item.src"
        alt=""
        width="15"
        height="15"
        loading="lazy"
        decoding="async"
      >
      <span
        v-else-if="item.svg"
        class="vw-platform-icon"
        aria-hidden="true"
        v-html="item.svg"
      />
      {{ item.label }}
    </span>
  </div>
</template>

<style>
.vw-platforms {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-top: 10px;
  color: var(--vw-muted);
  font-size: 12px;
}

.vw-platforms span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  line-height: 1;
}

.vw-platform-icon {
  display: inline-block;
  width: 15px;
  height: 15px;
  flex: none;
  object-fit: contain;
  vertical-align: middle;
  color: #111;
}

html.dark .vw-platform-icon {
  color: #f3f4f6;
}

.vw-platform-icon :is(svg) {
  width: 15px;
  height: 15px;
  display: block;
}
</style>

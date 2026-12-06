<script setup lang="ts">
import { ProductCard } from '@collected-works/mdit-remote'
import { computed, onMounted, shallowRef, watch } from 'vue'
import { NuxtLink } from '#components'
import type { Work } from '#shared/types/work'
import { ORDER_KEY, arrangeRows, marqueeBootScript, shuffleIndices } from '~/utils/marquee-order'

const props = defineProps<{ items: Work[] }>()

/**
 * 两行反向滚动，顺序在每次访问时打乱。
 * SSG/SSR 的 HTML 先给出稳定顺序，内联启动脚本在 hydration 前重排 DOM，
 * 并通过 window 把顺序交给组件，避免二次回流。
 */
let needsShuffleOnMount = false

function identity(count: number) {
  return Array.from({ length: count }, (_, i) => i)
}

function initialOrder(count: number): number[] {
  if (import.meta.env.SSR) return identity(count)
  const w = window as unknown as Record<string, number[] | undefined>
  const injected = w[ORDER_KEY]
  if (injected) {
    Reflect.deleteProperty(w, ORDER_KEY)
    if (injected.length === count) return injected
  }
  if (document.querySelector('.vw-marquee')) {
    needsShuffleOnMount = true
    return identity(count)
  }
  return shuffleIndices(count)
}

const order = shallowRef(initialOrder(props.items.length))

const rows = computed(() =>
  arrangeRows(order.value).map((row) =>
    row.map((i) => ({ index: i, item: props.items[i]! })),
  ),
)

onMounted(() => {
  if (needsShuffleOnMount) order.value = shuffleIndices(props.items.length)
})
watch(
  () => props.items,
  (items) => {
    order.value = shuffleIndices(items.length)
  },
)

/** 每行渲染两遍，translateX(-50%) 才能无缝循环。 */
function looped<T>(row: T[]) {
  return row.concat(row)
}
</script>

<template>
  <div
    v-if="rows.length"
    class="vw-marquee"
    role="region"
    :aria-label="`作品滚动展示，${items.length} 款`"
    :data-count="items.length"
  >
    <ul
      v-for="(row, rowIndex) in rows"
      :key="rowIndex"
      class="vw-marquee-track"
      :class="{ 'vw-marquee-track--reverse': rowIndex === 1 }"
      :style="{ '--count': String(row.length) }"
    >
      <li
        v-for="(entry, index) in looped(row)"
        :key="`${rowIndex}-${entry.item.url}-${index}`"
        class="vw-marquee-item"
        :data-i="entry.index"
        :data-copy="index >= row.length ? '1' : '0'"
        :aria-hidden="index >= row.length ? 'true' : undefined"
      >
        <ProductCard
:link-component="NuxtLink"
          :item="entry.item"
          variant="mini"
          :tabindex="index >= row.length ? -1 : undefined"
        />
      </li>
    </ul>
    <div hidden v-html="marqueeBootScript" />
  </div>
</template>

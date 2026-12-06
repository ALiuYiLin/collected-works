<script setup lang="ts">
import { ref, useId } from 'vue'
import type { RemoteTab } from '../remote-types'

const props = defineProps<{ tabs: RemoteTab[] }>()

const active = ref(0)
const baseId = useId()

const tabId = (index: number) => `${baseId}-tab-${index}`
const panelId = (index: number) => `${baseId}-panel-${index}`

function move(step: number) {
  const total = props.tabs.length
  if (!total) return
  active.value = (active.value + step + total) % total
}
</script>

<template>
  <div class="vw-content-tabs">
    <div class="vw-tabs-bar" role="tablist" aria-label="作品介绍">
      <button
        v-for="(tab, index) in tabs"
        :id="tabId(index)"
        :key="tab.title"
        class="vw-tab"
        :class="{ 'is-active': index === active }"
        type="button"
        role="tab"
        :aria-selected="index === active"
        :aria-controls="panelId(index)"
        :tabindex="index === active ? 0 : -1"
        @click="active = index"
        @keydown.left.prevent="move(-1)"
        @keydown.right.prevent="move(1)"
      >
        {{ tab.title }}
      </button>
    </div>

    <div
      v-for="(tab, index) in tabs"
      :id="panelId(index)"
      :key="`panel-${tab.title}`"
      class="vw-content-tabs-body vw-prose"
      role="tabpanel"
      :aria-labelledby="tabId(index)"
      :hidden="index !== active"
      v-html="tab.html"
    />
  </div>
</template>

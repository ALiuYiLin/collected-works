<script setup lang="ts">
import { ref, useId } from 'vue'
import type { WorkTab } from '#shared/types/work'

const props = defineProps<{ tabs: WorkTab[] }>()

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

<style>
.vw-content-tabs {
  margin-top: 8px;
}

.vw-content-tabs-body {
  margin-top: 12px;
}

.vw-tab {
  position: relative;
  padding: 10px 0 12px;
  border: 0;
  background: none;
  color: var(--vw-muted);
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
}

.vw-tab:hover {
  color: var(--vw-blue);
}

.vw-tab:focus-visible {
  outline: 2px solid var(--vw-blue);
  outline-offset: 3px;
  border-radius: 4px;
}

.vw-tab.is-active {
  color: var(--vw-blue);
}

.vw-tab.is-active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  border-radius: 2px;
  background: var(--vw-blue);
}

.vw-content-tabs .vw-content-tabs-body[hidden] {
  display: none;
}
</style>

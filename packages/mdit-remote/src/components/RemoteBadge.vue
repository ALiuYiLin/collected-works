<script setup lang="ts">
import { computed } from 'vue'
import type { RemoteBadgeTone } from '../types'

const props = withDefaults(
  defineProps<{
    text: string
    tone?: RemoteBadgeTone
  }>(),
  { tone: 'primary' },
)

const palette: Record<RemoteBadgeTone, { background: string; color: string; border: string }> = {
  primary: { background: '#e9f7ef', color: '#147439', border: '#b7e4c9' },
  info: { background: '#eaf1ff', color: '#1d4ed8', border: '#c7d8ff' },
  warn: { background: '#fff4e5', color: '#b45309', border: '#f6d5a8' },
}

const style = computed(() => {
  const tone = palette[props.tone]
  return {
    display: 'inline-flex',
    alignItems: 'center',
    height: '24px',
    padding: '0 10px',
    borderRadius: '999px',
    border: `1px solid ${tone.border}`,
    background: tone.background,
    color: tone.color,
    fontSize: '12px',
    fontWeight: '600',
    lineHeight: '1',
    whiteSpace: 'nowrap',
  }
})
</script>

<template>
  <span :style="style">{{ text }}</span>
</template>

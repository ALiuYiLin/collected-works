<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    start?: number
    step?: number
    label?: string
  }>(),
  { start: 0, step: 1, label: '计数' },
)

const count = ref(props.start)
const text = computed(() => `${props.label}：${count.value}`)

const baseStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  padding: '4px 10px',
  border: '1px solid #d7dbe3',
  borderRadius: '10px',
  background: '#fff',
  color: '#0c111d',
  fontSize: '14px',
  lineHeight: '1.4',
} as const

const buttonStyle = {
  width: '24px',
  height: '24px',
  padding: '0',
  border: '1px solid #d7dbe3',
  borderRadius: '8px',
  background: '#f5f6f8',
  color: '#0c111d',
  fontSize: '14px',
  lineHeight: '1',
  cursor: 'pointer',
} as const
</script>

<template>
  <span :style="baseStyle">
    <button type="button" :style="buttonStyle" :aria-label="`${label}减 ${step}`" @click="count -= step">
      −
    </button>
    <strong :style="{ minWidth: '80px', textAlign: 'center', fontWeight: 600 }">{{ text }}</strong>
    <button type="button" :style="buttonStyle" :aria-label="`${label}加 ${step}`" @click="count += step">
      +
    </button>
  </span>
</template>

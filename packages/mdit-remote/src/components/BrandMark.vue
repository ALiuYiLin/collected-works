<script setup lang="ts">
withDefaults(
  defineProps<{
    src?: string
    alt?: string
  }>(),
  { alt: '' },
)
</script>

<template>
  <img
    v-if="src"
    class="vw-mark vw-mark-img"
    :src="src"
    :alt="alt"
    width="40"
    height="40"
    decoding="async"
    :style="{ width: '28px', height: '28px', objectFit: 'contain', borderRadius: '6px' }"
  >
  <svg
    v-else
    class="vw-mark"
    width="32"
    height="32"
    viewBox="0 0 32 32"
    aria-hidden="true"
    :style="{ color: 'var(--vw-primary, #1da350)', display: 'block', flex: 'none' }"
  >
    <rect width="32" height="32" rx="8" fill="currentColor" />
    <path d="M9 9.5h3.7L16 18.2 19.3 9.5H23L17.2 23h-2.4L9 9.5z" fill="#fff" />
  </svg>
</template>

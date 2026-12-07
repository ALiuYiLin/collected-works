<script setup lang="ts">
defineProps<{
  message: string
  source: string
}>()
</script>

<template>
  <div class="md-error">
    <p class="md-error-title">编译失败</p>
    <pre class="md-error-message">{{ message }}</pre>
    <details class="md-error-source">
      <summary>查看原文</summary>
      <pre>{{ source }}</pre>
    </details>
  </div>
</template>

<style scoped>
.md-error {
  display: grid;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid color-mix(in hsl, #d64545 35%, var(--vw-border));
  border-left: 4px solid #d64545;
  border-radius: 12px;
  background: var(--vw-card);
}

.md-error-title {
  margin: 0;
  color: #d64545;
  font-weight: 700;
}

.md-error-message {
  margin: 0;
  overflow: auto;
  max-height: 200px;
  color: var(--vw-muted);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.md-error-source pre {
  overflow: auto;
  max-height: 260px;
  margin: 8px 0 0;
  font-size: 12px;
}
</style>

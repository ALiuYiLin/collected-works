<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { compileMarkdown, createIsland, type IslandApp } from '@/features/md-compiler/compile'

const props = defineProps<{ source: string }>()

const host = ref<HTMLElement | null>(null)
const status = ref<'idle' | 'compiling' | 'ready' | 'error'>('idle')
const error = ref('')

let island: IslandApp | null = null

async function render() {
  status.value = 'compiling'
  error.value = ''

  try {
    const result = await compileMarkdown(props.source)
    island?.unmount()
    island = createIsland(result)

    if (host.value) {
      host.value.replaceChildren()
      island.mount(host.value)
      status.value = 'ready'
    }
  } catch (err) {
    island?.unmount()
    island = null
    error.value = err instanceof Error ? err.message : String(err)
    status.value = 'error'
  }
}

onMounted(render)

watch(
  () => props.source,
  () => {
    void render()
  },
)

onBeforeUnmount(() => {
  island?.unmount()
  island = null
})
</script>

<template>
  <div class="md-content">
    <p v-if="status === 'compiling'" class="md-content-hint">编译中…</p>
    <MdCompileError v-else-if="status === 'error'" :message="error" :source="source" />
    <div ref="host" class="md-content-island" />
  </div>
</template>

<style scoped>
.md-content {
  display: block;
}

.md-content-hint {
  margin: 0;
  color: var(--vw-muted);
  font-size: 14px;
}

.md-content-island:empty {
  display: none;
}
</style>

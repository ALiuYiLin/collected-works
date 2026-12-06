<script setup lang="ts">
import { onMounted, ref, shallowRef, watch, type Component } from 'vue'
import { compileMarkdown } from '~/utils/md-compiler/compile'

const props = defineProps<{ source: string }>()

const component = shallowRef<Component | null>(null)
const status = ref<'idle' | 'compiling' | 'ready' | 'error'>('idle')
const error = ref('')

async function compile() {
  status.value = 'compiling'
  error.value = ''

  try {
    const result = await compileMarkdown(props.source)
    console.log('result: ', result);
    component.value = result.component
    status.value = 'ready'
  } catch (err) {
    component.value = null
    error.value = err instanceof Error ? err.message : String(err)
    status.value = 'error'
  }
}

onMounted(compile)

watch(
  () => props.source,
  () => {
    component.value = null
    void compile()
  },
)
</script>

<template>
  <div class="md-content">
    <p v-if="status === 'compiling'" class="md-content-hint">编译中…</p>
    <MdCompileError v-else-if="status === 'error'" :message="error" :source="source" />
    <component :is="component" v-else-if="component" />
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
</style>

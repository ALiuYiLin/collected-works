<script setup lang="ts">
import { computed, ref } from 'vue'

export interface TabDraft {
  title: string
  file?: string
  content: string
  preview: boolean
}

const props = defineProps<{
  modelValue: TabDraft
  index: number
  removable: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: TabDraft]
  remove: []
}>()

const tab = computed(() => props.modelValue)
const previewSource = ref('')

function patch(value: Partial<TabDraft>) {
  emit('update:modelValue', { ...props.modelValue, ...value })
}

function compile() {
  previewSource.value = props.modelValue.content
  patch({ preview: true })
}

function closePreview() {
  patch({ preview: false })
}
</script>

<template>
  <div class="tab-editor">
    <div class="tab-editor-head">
      <span class="tab-editor-index">Tab {{ index + 1 }}</span>
      <input
        class="vw-input tab-editor-title"
        :value="tab.title"
        placeholder="标题（如：概览）"
        @input="patch({ title: ($event.target as HTMLInputElement).value })"
      >
      <input
        class="vw-input tab-editor-file"
        :value="tab.file || ''"
        placeholder="文件名（留空自动生成）"
        @input="patch({ file: ($event.target as HTMLInputElement).value || undefined })"
      >
      <button v-if="removable" class="vw-btn vw-btn--small" type="button" @click="emit('remove')">
        删除
      </button>
    </div>

    <div class="tab-editor-body">
      <textarea
        class="tab-editor-input"
        :value="tab.content"
        spellcheck="false"
        placeholder="markdown 正文…"
        @input="patch({ content: ($event.target as HTMLTextAreaElement).value })"
      />
      <div v-if="tab.preview" class="tab-editor-preview">
        <div class="tab-editor-preview-head">
          <span>预览</span>
          <button class="vw-btn vw-btn--small" type="button" @click="closePreview">收起</button>
        </div>
        <div class="tab-editor-preview-body vw-prose">
          <MdContent :source="previewSource" />
        </div>
      </div>
    </div>

    <div class="tab-editor-actions">
      <button class="vw-btn vw-btn--small" type="button" @click="compile()">编译预览</button>
      <span class="tab-editor-hint">预览使用浏览器端编译（与 /md-demo 同一套）</span>
    </div>
  </div>
</template>

<style scoped>
.tab-editor {
  display: grid;
  gap: 10px;
  padding: 14px;
  border: 1px solid var(--vw-border);
  border-radius: 12px;
  background: var(--vw-card);
}

.tab-editor-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tab-editor-index {
  color: var(--vw-muted);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.tab-editor-title {
  flex: 1 1 160px;
}

.tab-editor-file {
  flex: 1 1 160px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}

.tab-editor-body {
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(0, 1fr);
}

.tab-editor-input {
  width: 100%;
  min-height: 180px;
  padding: 10px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 10px;
  background: var(--vw-bg);
  color: var(--vw-fg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.6;
  resize: vertical;
}

.tab-editor-preview {
  display: grid;
  gap: 8px;
  padding: 12px;
  border: 1px dashed var(--vw-border);
  border-radius: 10px;
}

.tab-editor-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--vw-muted);
  font-size: 12px;
}

.tab-editor-preview-body {
  max-height: 420px;
  overflow: auto;
}

.tab-editor-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tab-editor-hint {
  color: var(--vw-muted);
  font-size: 12px;
}
</style>

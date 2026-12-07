<script setup lang="ts">
import { ref } from 'vue'
import MdContent from '@/components/md/MdContent.vue'
import { useHead } from '@/utils/head'
import { fetchWorkSource } from '@/utils/works-client'

useHead({ title: 'Markdown 浏览器编译验证 · Collected Works' })

const fence = String.fromCharCode(96).repeat(3)

const SAMPLE = [
  ':::md',
  '# 浏览器里编译 Markdown',
  '',
  '<CoverArt title="Browser Compile" caption="md → vue" accent="mint" />',
  '',
  '<RemoteBadge text="import map" tone="info" />',
  '',
  '<RemoteCounter :start="3" label="远程计数" />',
  '',
  '::: tip 这条提示来自 markdown 容器',
  '正文里的 `{{ count }}` 会被 Vue 编译成插值；代码块里的 `{{ }}` 保持原样。',
  ':::',
  '',
  '当前计数：**{{ count }}**',
  '',
  '<button class="vw-btn vw-btn--primary" @click="count++">点我 +1</button>',
  '',
  fence + 'ts',
  "// 代码块里的插值不会被编译",
  "const template = '{{ count }}'",
  fence,
  '',
  '<script setup>',
  "import { ref } from 'vue'",
  "import { CoverArt, RemoteBadge, RemoteCounter } from '@collected-works/mdit-remote'",
  '',
  'const count = ref(0)',
  // 避免在 SFC 的 script 块里出现闭合标签
  '</scr' + 'ipt>',
  '',
  '<style scoped>',
  'h1 { color: var(--vw-primary); }',
  '</style>',
  ':::',
].join('\n')

const draft = ref(SAMPLE)
const source = ref(SAMPLE)
const loading = ref(false)
const loadError = ref('')

async function compileDraft() {
  source.value = draft.value
}

async function loadFromApi() {
  loading.value = true
  loadError.value = ''
  try {
    const data = await fetchWorkSource('markdown-playground')
    const all = data.tabs.find((tab) => tab.content.includes('shiki')) ?? data.tabs[data.tabs.length - 1]
    draft.value = all?.content ?? data.overview
    source.value = draft.value
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : String(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="demo">
    <div class="vw-container demo-inner">
      <header class="demo-head">
        <p class="vw-crumb"><RouterLink to="/">首页</RouterLink><span> / 验证页</span></p>
        <h1>浏览器端 markdown → Vue 组件</h1>
        <p class="vw-lede">
          左边编辑 markdown，点「编译」后由 Worker 里的 <code>@vue/compiler-sfc</code> 编译成组件，
          通过 blob ESM + import map 在独立岛屿里渲染；<code>vue</code> 与 <code>@collected-works/mdit-remote</code> 都由 import map 解析。
        </p>
      </header>

      <div class="demo-grid">
        <section class="demo-pane">
          <div class="demo-pane-head">
            <span>markdown</span>
            <div class="demo-actions">
              <button class="vw-btn" type="button" :disabled="loading" @click="loadFromApi">
                {{ loading ? '载入中…' : '从 API 载入' }}
              </button>
              <button class="vw-btn vw-btn--primary" type="button" @click="compileDraft">编译</button>
            </div>
          </div>
          <textarea v-model="draft" class="demo-input" spellcheck="false" />
          <p v-if="loadError" class="demo-error">{{ loadError }}</p>
        </section>

        <section class="demo-pane">
          <div class="demo-pane-head">
            <span>渲染结果</span>
          </div>
          <div class="demo-output vw-prose">
            <MdContent :source="source" />
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.demo {
  padding: 24px 0 64px;
}

.demo-inner {
  display: grid;
  gap: 20px;
}

.demo-head {
  display: grid;
  gap: 8px;
}

.demo-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
}

@media (max-width: 900px) {
  .demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.demo-pane {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.demo-pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--vw-muted);
  font-size: 13px;
}

.demo-actions {
  display: flex;
  gap: 8px;
}

.demo-input {
  width: 100%;
  min-height: 420px;
  padding: 12px 14px;
  border: 1px solid var(--vw-border);
  border-radius: 12px;
  background: var(--vw-card);
  color: var(--vw-fg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.7;
  resize: vertical;
}

.demo-output {
  min-height: 420px;
  padding: 4px 16px 16px;
  border: 1px solid var(--vw-border);
  border-radius: 12px;
  background: var(--vw-card);
}

.demo-error {
  margin: 0;
  color: #d64545;
  font-size: 13px;
}
</style>

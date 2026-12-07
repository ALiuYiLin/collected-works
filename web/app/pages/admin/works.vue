<script setup lang="ts">
import { computed, ref } from 'vue'
import type { WorkAccent, WorkDetailPayload, WorkSourcePayload, WorksResponse } from '#shared/types/work'

useHead({ title: '作品管理 · Collected Works' })

interface TabDraft {
  title: string
  content: string
  preview: boolean
}

interface Draft {
  id: string
  title: string
  summary: string
  category: string
  accent: WorkAccent
  order: number
  featured?: number
  date?: string
  version?: string
  updated?: string
  size?: string
  lang?: string
  icon?: string
  cover?: string
  url?: string
  tags: string
  platforms: string
  overview: string
  tabs: TabDraft[]
  /** 原样带回的字段（actions 等表单未覆盖的部分） */
  extra: Record<string, unknown>
}

const { data: session } = useAuthSession()

const ACCENTS: WorkAccent[] = ['mint', 'amber', 'sea', 'lilac', 'clay', 'ink']

const { data: works, refresh: refreshWorks } = await useFetch<WorksResponse>('/api/works', {
  key: 'admin-works',
})

const draft = ref<Draft | null>(null)
const isNew = ref(true)
const saving = ref(false)
const message = ref('')
const overviewPreview = ref('')
const showOverviewPreview = ref(false)

function compileOverview() {
  overviewPreview.value = draft.value?.overview ?? ''
  showOverviewPreview.value = true
}
const error = ref('')

const worksList = computed(() => works.value?.items ?? [])

function splitList(value: string): string[] {
  return value
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function nextOrder(): number {
  return Math.max(0, ...worksList.value.map((item) => item.order)) + 1
}

function blankDraft(): Draft {
  return {
    id: '',
    title: '',
    summary: '',
    category: '',
    accent: 'mint',
    order: nextOrder(),
    tags: '',
    platforms: '',
    overview: '',
    tabs: [{ title: '概览', content: '', preview: false }],
    extra: {},
  }
}

function startNew() {
  isNew.value = true
  draft.value = blankDraft()
  message.value = ''
  error.value = ''
}

async function edit(id: string) {
  error.value = ''
  message.value = ''

  try {
    const [detail, source] = await Promise.all([
      $fetch<WorkDetailPayload>(`/api/works/${id}`),
      $fetch<WorkSourcePayload>(`/api/works/${id}/source`),
    ])

    const tabs: TabDraft[] = (source.tabs ?? []).map((tab) => ({
      title: tab.title,
      content: tab.content,
      preview: false,
    }))

    const { tabs: _tabs, ...rest } = detail
    void _tabs

    draft.value = {
      id: rest.id,
      title: rest.title,
      summary: rest.summary,
      category: rest.category,
      accent: rest.accent,
      order: rest.order,
      featured: rest.featured,
      date: rest.date,
      version: rest.version,
      updated: rest.updated,
      size: rest.size,
      lang: rest.lang,
      icon: rest.icon,
      cover: rest.cover,
      url: rest.url,
      tags: (rest.tags ?? []).join(', '),
      platforms: (rest.platforms ?? [])
        .map((item) => (typeof item === 'string' ? item : (item.label ?? item.text ?? item.icon ?? '')))
        .filter(Boolean)
        .join(', '),
      overview: source.overview ?? '',
      tabs,
      extra: rest as unknown as Record<string, unknown>,
    }
    isNew.value = false
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
}

function addTab() {
  draft.value?.tabs.push({ title: `Tab ${(draft.value.tabs.length + 1).toString()}`, content: '', preview: false })
}

function setTab(index: number, value: TabDraft) {
  if (draft.value) draft.value.tabs[index] = value
}

function removeTab(index: number) {
  draft.value?.tabs.splice(index, 1)
}

async function save() {
  const current = draft.value
  if (!current) return

  error.value = ''
  message.value = ''

  if (!current.title.trim()) {
    error.value = '标题不能为空'
    return
  }
  if (!current.summary.trim()) {
    error.value = '简介不能为空'
    return
  }
  if (!current.category.trim()) {
    error.value = '分类不能为空'
    return
  }
  if (isNew.value && !current.id.trim()) {
    error.value = '新建时 id 不能为空'
    return
  }

  const payload = {
    ...current.extra,
    id: current.id.trim(),
    title: current.title.trim(),
    summary: current.summary.trim(),
    category: current.category.trim(),
    accent: current.accent,
    order: Number(current.order) || 0,
    featured: typeof current.featured === 'number' && Number.isFinite(current.featured) ? current.featured : undefined,
    date: current.date?.trim() || undefined,
    version: current.version?.trim() || undefined,
    updated: current.updated?.trim() || undefined,
    size: current.size?.trim() || undefined,
    lang: current.lang?.trim() || undefined,
    icon: current.icon?.trim() || undefined,
    cover: current.cover?.trim() || undefined,
    url: current.url?.trim() || `/works/${current.id.trim()}`,
    tags: splitList(current.tags),
    platforms: splitList(current.platforms),
    overview: current.overview,
    tabs: current.tabs
      .filter((tab) => tab.title.trim())
      .map((tab) => ({
        title: tab.title.trim(),
        content: tab.content,
      })),
  }

  saving.value = true

  try {
    if (isNew.value) {
      await $fetch('/api/works', { method: 'POST', body: payload })
      message.value = '已创建'
    } else {
      await $fetch(`/api/works/${current.id}`, { method: 'PUT', body: payload })
      message.value = '已保存'
    }

    await refreshWorks()
    await edit(payload.id)
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!draft.value) return
  if (!window.confirm(`确定删除作品「${draft.value.title || draft.value.id}」？`)) return

  error.value = ''
  try {
    await $fetch(`/api/works/${draft.value.id}`, { method: 'DELETE' })
    message.value = '已删除'
    await refreshWorks()
    startNew()
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
}

startNew()
</script>

<template>
  <div class="admin">
    <div class="vw-container admin-inner">
      <header class="admin-head">
        <div>
          <p class="vw-crumb"><NuxtLink to="/">首页</NuxtLink><span> / 作品管理</span></p>
          <h1>作品管理</h1>
          <p class="vw-lede">
            新增 / 修改 / 删除作品与 tab。保存直接写对象存储（S3），tab 预览使用浏览器端编译。
          </p>
        </div>
        <NuxtLink v-if="session?.authenticated" to="/" class="vw-btn">回首页</NuxtLink>
      </header>

      <p v-if="!session?.authenticated" class="admin-notice">
        需要管理员登录：回到首页连点头部 logo 7 次，点「管理端登录」。
      </p>

      <div v-else class="admin-grid">
        <aside class="admin-side">
          <button class="vw-btn vw-btn--primary admin-new" type="button" @click="startNew">新建作品</button>
          <ul class="admin-list">
            <li v-for="item in worksList" :key="item.id">
              <button
                class="admin-list-item"
                :class="{ 'is-active': draft?.id === item.id && !isNew }"
                type="button"
                @click="edit(item.id)"
              >
                <span class="admin-list-title">{{ item.title }}</span>
                <span class="admin-list-meta">{{ item.category }} · #{{ item.order }}</span>
              </button>
            </li>
          </ul>
        </aside>

        <section v-if="draft" class="admin-editor">
          <div class="admin-editor-head">
            <h2>{{ isNew ? '新建作品' : `编辑：${draft.title || draft.id}` }}</h2>
            <div class="admin-editor-actions">
              <button class="vw-btn vw-btn--primary" type="button" :disabled="saving" @click="save">
                {{ saving ? '保存中…' : '保存' }}
              </button>
              <button v-if="!isNew" class="vw-btn" type="button" @click="remove">删除</button>
            </div>
          </div>

          <p v-if="message" class="admin-message">{{ message }}</p>
          <p v-if="error" class="admin-error">{{ error }}</p>

          <form class="admin-form" @submit.prevent="save">
            <label class="admin-field">
              <span>ID <em>（新建必填，编辑不可改）</em></span>
              <input v-model="draft.id" class="vw-input" :disabled="!isNew" placeholder="my-work">
            </label>
            <label class="admin-field">
              <span>标题</span>
              <input v-model="draft.title" class="vw-input" placeholder="作品名">
            </label>
            <label class="admin-field admin-field--wide">
              <span>简介</span>
              <textarea v-model="draft.summary" class="admin-textarea" rows="2" />
            </label>
            <label class="admin-field">
              <span>分类</span>
              <input v-model="draft.category" class="vw-input" placeholder="设计 / 产品 …">
            </label>
            <label class="admin-field">
              <span>强调色</span>
              <select v-model="draft.accent" class="vw-input">
                <option v-for="accent in ACCENTS" :key="accent" :value="accent">{{ accent }}</option>
              </select>
            </label>
            <label class="admin-field">
              <span>排序 order</span>
              <input v-model.number="draft.order" class="vw-input" type="number">
            </label>
            <label class="admin-field">
              <span>精选权重 featured</span>
              <input v-model.number="draft.featured" class="vw-input" type="number" placeholder="留空不进精选">
            </label>
            <label class="admin-field">
              <span>标签（逗号分隔）</span>
              <input v-model="draft.tags" class="vw-input" placeholder="字体, 排版">
            </label>
            <label class="admin-field">
              <span>平台（逗号分隔）</span>
              <input v-model="draft.platforms" class="vw-input" placeholder="Web, macOS">
            </label>
            <label class="admin-field">
              <span>图标 icon</span>
              <input v-model="draft.icon" class="vw-input" placeholder="字 / /icon.svg / emoji">
            </label>
            <label class="admin-field">
              <span>封面 cover</span>
              <input v-model="draft.cover" class="vw-input" placeholder="https://…">
            </label>
            <label class="admin-field">
              <span>URL</span>
              <input v-model="draft.url" class="vw-input" placeholder="/works/my-work">
            </label>
            <label class="admin-field">
              <span>日期 date</span>
              <input v-model="draft.date" class="vw-input" placeholder="2026-01-01">
            </label>
            <label class="admin-field">
              <span>版本 version</span>
              <input v-model="draft.version" class="vw-input" placeholder="1.0.0">
            </label>
            <label class="admin-field">
              <span>更新 updated</span>
              <input v-model="draft.updated" class="vw-input" placeholder="2026-02-11">
            </label>
            <label class="admin-field">
              <span>语言 lang</span>
              <input v-model="draft.lang" class="vw-input" placeholder="中文 / Latin">
            </label>
            <label class="admin-field">
              <span>体积 size</span>
              <input v-model="draft.size" class="vw-input" placeholder="12 MB">
            </label>
          </form>

          <div class="admin-overview">
            <div class="admin-tabs-head">
              <h3>概览正文</h3>
              <button class="vw-btn vw-btn--small" type="button" @click="compileOverview">编译预览</button>
            </div>
            <textarea v-model="draft.overview" class="admin-textarea" rows="6" placeholder="tabs 之外的正文（可留空）" />
            <div v-if="showOverviewPreview" class="tab-editor-preview">
              <div class="tab-editor-preview-head">
                <span>预览</span>
                <button class="vw-btn vw-btn--small" type="button" @click="showOverviewPreview = false">收起</button>
              </div>
              <div class="tab-editor-preview-body vw-prose">
                <MdContent :source="overviewPreview" />
              </div>
            </div>
          </div>

          <div class="admin-tabs">
            <div class="admin-tabs-head">
              <h3>Tab 正文</h3>
              <button class="vw-btn vw-btn--small" type="button" @click="addTab">新增 Tab</button>
            </div>
            <WorkTabEditor
              v-for="(tab, index) in draft.tabs"
              :key="index"
              :model-value="tab"
              :index="index"
              :removable="draft.tabs.length > 1"
              @update:model-value="setTab(index, $event)"
              @remove="removeTab(index)"
            />
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin {
  padding: 24px 0 64px;
}

.admin-inner {
  display: grid;
  gap: 18px;
}

.admin-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.admin-notice {
  padding: 14px 16px;
  border: 1px solid var(--vw-border);
  border-radius: 12px;
  background: var(--vw-card);
  color: var(--vw-muted);
}

.admin-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: 260px minmax(0, 1fr);
  align-items: start;
}

@media (max-width: 900px) {
  .admin-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.admin-side {
  display: grid;
  gap: 12px;
  position: sticky;
  top: 84px;
}

.admin-new {
  width: 100%;
}

.admin-list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 60vh;
  overflow: auto;
}

.admin-list-item {
  display: grid;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--vw-fg);
  text-align: left;
  cursor: pointer;
}

.admin-list-item:hover {
  border-color: var(--vw-border);
  background: var(--vw-card);
}

.admin-list-item.is-active {
  border-color: var(--vw-primary);
  background: var(--vw-card);
}

.admin-list-title {
  font-weight: 700;
  font-size: 14px;
}

.admin-list-meta {
  color: var(--vw-muted);
  font-size: 12px;
}

.admin-editor {
  display: grid;
  gap: 16px;
  min-width: 0;
}

.admin-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.admin-editor-actions {
  display: flex;
  gap: 8px;
}

.admin-message {
  margin: 0;
  color: var(--vw-primary);
  font-size: 13px;
}

.admin-error {
  margin: 0;
  color: #d64545;
  font-size: 13px;
  white-space: pre-wrap;
}

.admin-form {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}

.admin-field {
  display: grid;
  gap: 4px;
  font-size: 13px;
  color: var(--vw-muted);
}

.admin-field em {
  font-style: normal;
  font-size: 11px;
}

.admin-field--wide {
  grid-column: 1 / -1;
}

.admin-textarea {
  padding: 10px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 10px;
  background: var(--vw-card);
  color: var(--vw-fg);
  font: inherit;
  font-size: 14px;
  resize: vertical;
}

.admin-overview {
  display: grid;
  gap: 10px;
}

.admin-tabs {
  display: grid;
  gap: 12px;
}

.admin-tabs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.admin-tabs-head h3 {
  margin: 0;
  font-size: 15px;
}
</style>

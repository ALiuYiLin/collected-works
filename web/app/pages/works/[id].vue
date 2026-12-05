<script setup lang="ts">
import { computed } from 'vue'
import type { WorkDetail } from '#shared/types/work'
import { socialSvgs } from '~/utils/social-icons'

const route = useRoute()
const { data: work } = await useFetch<WorkDetail>(() => `/api/works/${route.params.id}`)

if (!work.value) {
  throw createError({ statusCode: 404, statusMessage: '作品不存在', fatal: true })
}

const item = computed(() => work.value as WorkDetail)

useHead({
  title: () => `${item.value.title} · Collected Works`,
  meta: [{ name: 'description', content: () => item.value.summary }],
})

const iconIsUrl = computed(
  () => Boolean(item.value.icon) && (/^https?:\/\//.test(item.value.icon!) || item.value.icon!.startsWith('/')),
)
const iconGlyph = computed(() => {
  if (!item.value.icon || iconIsUrl.value) return item.value.title.slice(0, 1)
  return item.value.icon
})

function formatDay(raw?: string) {
  if (!raw) return ''
  const date = new Date(raw)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

const metaIcons = {
  version: svg('<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M18 9c0 5-6 4-12 8"/>'),
  launched: svg('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  updated: svg('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 20v-4h-4"/>'),
  size: svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  lang: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>'),
}

const meta = computed(() =>
  [
    { key: 'version', text: item.value.version ? `v${item.value.version}` : '' },
    { key: 'launched', text: item.value.date ? `${formatDay(item.value.date)} 上线` : '' },
    { key: 'updated', text: item.value.updated ? `${formatDay(item.value.updated)} 更新` : '' },
    { key: 'size', text: item.value.size ? String(item.value.size) : '' },
    { key: 'lang', text: item.value.lang ? String(item.value.lang) : '' },
  ]
    .filter((entry) => entry.text)
    .map((entry) => ({ ...entry, icon: metaIcons[entry.key as keyof typeof metaIcons] })),
)

const actions = computed(() => item.value.actions ?? [])
const sections = computed(() => item.value.sections ?? [])
const showRail = computed(() => actions.value.length > 0)

function actionIcon(name?: string) {
  if (!name) return socialSvgs.link
  return socialSvgs[name] || socialSvgs.link
}
</script>

<template>
  <article class="vw-detail">
    <div class="vw-container">
      <p class="vw-crumb">
        <NuxtLink to="/">首页</NuxtLink>
        <span> / </span>
        <NuxtLink to="/works">全部作品</NuxtLink>
        <span v-if="item.category"> / {{ item.category }}</span>
        <span> / {{ item.title }}</span>
      </p>
      <div class="vw-detail-grid" :class="{ 'has-rail': showRail }">
        <header class="vw-detail-head">
          <div class="vw-detail-intro">
            <div
              class="vw-appicon"
              :class="[iconIsUrl ? 'has-logo' : `is-${item.accent}`]"
              aria-hidden="true"
            >
              <img v-if="iconIsUrl" :src="item.icon" :alt="item.title">
              <template v-else>{{ iconGlyph }}</template>
            </div>
            <div>
              <h1>{{ item.title }}</h1>
              <p class="vw-detail-summary">{{ item.summary }}</p>
              <PlatformBadges v-if="item.platforms.length" :platforms="item.platforms" />
            </div>
          </div>
          <ul v-if="meta.length" class="vw-meta">
            <li v-for="entry in meta" :key="entry.key">
              <span class="vw-meta-icon" aria-hidden="true" v-html="entry.icon" />
              {{ entry.text }}
            </li>
          </ul>
          <div v-if="item.tags.length" class="vw-detail-tags">
            <span v-for="tag in item.tags" :key="tag" class="vw-tag">{{ tag }}</span>
          </div>
        </header>

        <aside v-if="showRail" class="vw-rail">
          <a
            v-for="(action, index) in actions"
            :key="`${action.label}-${index}`"
            class="vw-btn vw-btn--large vw-btn--block vw-download"
            :class="index === 0 ? 'vw-btn--primary' : ''"
            :href="action.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="vw-action-btn">
              <span class="vw-action-icon" aria-hidden="true" v-html="actionIcon(action.icon)" />
              {{ action.label }}
            </span>
          </a>
        </aside>

        <div class="vw-tabs">
          <div class="vw-prose">
            <template v-for="section in sections" :key="section.title">
              <h2>{{ section.title }}</h2>
              <p>{{ section.body }}</p>
            </template>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

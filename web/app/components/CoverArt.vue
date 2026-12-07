<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  accent?: string
  title: string
  caption?: string
  cover?: string
  icon?: string
}>()

const variant = Math.abs(hash(props.title)) % 3
const iconIsUrl = computed(
  () => Boolean(props.icon) && (/^https?:\/\//.test(props.icon!) || props.icon!.startsWith('/')),
)
const iconIsEmoji = computed(() => Boolean(props.icon) && !iconIsUrl.value)
const mode = computed(() => {
  if (props.cover) return 'cover' as const
  if (props.icon) return 'icon' as const
  return 'wire' as const
})

function hash(value: string) {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0)
}
</script>

<template>
  <div
    class="vw-cover"
    :class="[`is-${accent || 'mint'}`, `is-v${variant}`, `is-mode-${mode}`]"
  >
    <img
      v-if="mode === 'cover'"
      class="vw-cover-photo"
      :src="cover"
      :alt="title"
      loading="lazy"
    >
    <div v-else-if="mode === 'icon'" class="vw-cover-icon">
      <img v-if="iconIsUrl" :src="icon" :alt="title" loading="lazy">
      <span v-else-if="iconIsEmoji" aria-hidden="true">{{ icon }}</span>
      <span class="vw-cover-icon-caption">{{ caption || title }}</span>
    </div>
    <div v-else class="vw-window">
      <div class="vw-window-bar">
        <i /><i /><i />
        <span>{{ caption || title }}</span>
      </div>
      <div class="vw-window-body">
        <div v-if="variant !== 1" class="vw-window-side">
          <b /><b /><b /><b />
        </div>
        <div class="vw-window-main">
          <strong />
          <p />
          <div class="vw-window-row">
            <em /><em /><em />
          </div>
          <u />
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.vw-cover {
  display: block;
  aspect-ratio: 16 / 10;
  padding: 14px;
  background: linear-gradient(160deg, #e7f8ef, #c6edd8);
  overflow: hidden;
  position: relative;
}

.vw-cover.is-mode-cover {
  padding: 0;
}

.vw-cover-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
}

.vw-cover-icon {
  height: 100%;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  text-align: center;
}

.vw-cover-icon img {
  width: min(72px, 28%);
  height: min(72px, 28%);
  object-fit: contain;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 10px 24px -16px rgba(16, 24, 40, 0.45);
}

.vw-cover-icon span[aria-hidden='true'] {
  font-size: clamp(40px, 8vw, 56px);
  line-height: 1;
}

.vw-cover-icon-caption {
  font-size: 12px;
  font-weight: 650;
  color: var(--vw-muted);
  max-width: 85%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vw-cover.is-ink .vw-cover-icon-caption {
  color: #9aadc4;
}

.vw-cover.is-amber { background: linear-gradient(160deg, #fff4e4, #ffd7a1); }

.vw-cover.is-sea { background: linear-gradient(160deg, #e7f1ff, #c9dcff); }

.vw-cover.is-lilac { background: linear-gradient(160deg, #f3edff, #ddcffc); }

.vw-cover.is-clay { background: linear-gradient(160deg, #ffeee8, #ffcbbd); }

.vw-cover.is-ink { background: linear-gradient(165deg, #1d2633, #10151d); }

.vw-window {
  height: 100%;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 10px 24px -18px rgba(16, 24, 40, 0.5);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.vw-cover.is-ink .vw-window {
  background: #1a2230;
  color: #d5deea;
}

.vw-window-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  background: rgba(255, 255, 255, 0.55);
  color: #667085;
  font-size: 10px;
}

.vw-cover.is-ink .vw-window-bar {
  background: #121822;
  color: #8ea0b8;
}

.vw-window-bar i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #d0d5dd;
}

.vw-cover.is-ink .vw-window-bar i { background: #3c4b61; }

.vw-window-bar i:first-child { background: #ff8b7b; }

.vw-window-bar span { margin-left: 6px; }

.vw-window-body {
  flex: 1;
  display: grid;
  grid-template-columns: 54px 1fr;
  gap: 8px;
  padding: 10px;
}

.vw-cover.is-v1 .vw-window-body { grid-template-columns: 1fr; }

.vw-cover.is-v2 .vw-window-body { grid-template-columns: 1fr 72px; }

.vw-window-side,
.vw-window-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vw-window-side b,
.vw-window-main strong,
.vw-window-main p,
.vw-window-main em,
.vw-window-main u {
  display: block;
  border-radius: 5px;
  background: #e7ebf1;
}

.vw-cover.is-ink .vw-window-side b,
.vw-cover.is-ink .vw-window-main strong,
.vw-cover.is-ink .vw-window-main p,
.vw-cover.is-ink .vw-window-main em {
  background: #2a3648;
}

.vw-window-side b { height: 8px; }

.vw-window-side b:first-child { background: var(--vw-primary); }

.vw-window-main strong { height: 12px; width: 62%; }

.vw-window-main p { height: 8px; }

.vw-window-row { display: flex; gap: 6px; }

.vw-window-row em { flex: 1; height: 36px; }

.vw-window-main u {
  margin-top: auto;
  width: 72px;
  height: 16px;
  border-radius: 999px;
  background: var(--vw-primary);
  text-decoration: none;
}
</style>

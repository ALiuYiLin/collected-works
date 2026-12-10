<script setup lang="ts">
import BrandMark from '@/components/BrandMark.vue'
import { resolveSocialIcon } from '@/utils/social-icons'
import { useSiteConfig } from '@/composables/useSiteConfig'
import { useThemeMode } from '@/composables/useThemeMode'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { SocialLink } from '@/types/site'

const route = useRoute()
const { isDark, toggle } = useThemeMode()
const open = ref(false)



const config = useSiteConfig()

function isExternal(link?: string): boolean {
  return Boolean(link && /^https?:\/\//.test(link))
}
const brand = computed(() => config.brand)
const logo = computed(() => config.logo?.trim() || '')
const logoLink = computed(() => config.logoLink?.trim() || '/')
const nav = computed(() => config.nav)
const socialLinks = computed(() =>
  config.socialLinks.map((item) => ({
    ...item,
    resolvedIcon: resolveSocialIcon(item.icon),
  })),
)

function active(link: string) {
  const path = route.path
  if (link === '/') return path === '/'
  const bare = link.replace(/\/$/, '')
  return path === link || path === bare || path.startsWith(`${bare}/`)
}

function socialLabel(item: SocialLink) {
  if (item.ariaLabel) return item.ariaLabel
  if (typeof item.icon === 'string') {
    if (/^https?:\/\//i.test(item.icon) || item.icon.startsWith('/') || item.icon.includes('/')) {
      try {
        return new URL(item.link, 'https://local.invalid').hostname || '外链'
      } catch {
        return '外链'
      }
    }
    return item.icon
  }
  return '外链'
}

function closeMenu() {
  open.value = false
}

watch(
  () => route.path,
  () => {
    open.value = false
  },
)

watch(open, (value) => {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('vw-nav-open', value)
})

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.documentElement.classList.remove('vw-nav-open')
})
</script>

<template>
  <header class="vw-header">
    <div class="vw-container vw-header-inner">
      <a
        v-if="isExternal(logoLink)"
        class="vw-brand"
        :href="logoLink"
        :aria-label="brand"
        target="_blank"
        rel="noopener noreferrer"
      >
        <BrandMark :src="logo || undefined" :alt="brand" />
        <span>{{ brand }}</span>
      </a>
      <RouterLink v-else class="vw-brand" :to="logoLink" :aria-label="brand">
        <BrandMark :src="logo || undefined" :alt="brand" />
        <span>{{ brand }}</span>
      </RouterLink>
      <nav class="vw-nav" aria-label="主导航">
        <template v-for="item in nav" :key="item.link">
          <a
            v-if="isExternal(item.link)"
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            :class="{ 'is-active': active(item.link) }"
          >
            {{ item.text }}
          </a>
          <RouterLink
            v-else
            :to="item.link"
            :aria-current="active(item.link) ? 'page' : undefined"
            :class="{ 'is-active': active(item.link) }"
          >
            {{ item.text }}
          </RouterLink>
        </template>
      </nav>
      <div class="vw-header-actions">
        <a
          v-for="item in socialLinks"
          :key="item.link"
          class="vw-icon-btn vw-desktop-only"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="socialLabel(item)"
        >
          <span class="vw-social-icon">
            <img
              v-if="item.resolvedIcon.kind === 'img'"
              :src="item.resolvedIcon.value"
              alt=""
              width="16"
              height="16"
            >
            <span v-else aria-hidden="true" v-html="item.resolvedIcon.value" />
          </span>
        </a>
        <button
          class="vw-icon-btn"
          type="button"
          :aria-pressed="isDark"
          :aria-label="isDark ? '切换到浅色' : '切换到深色'"
          @click="toggle"
        >
          <svg v-if="isDark" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z" />
          </svg>
        </button>
        <button
          class="vw-icon-btn vw-menu-btn"
          type="button"
          :aria-expanded="open"
          :aria-label="open ? '关闭菜单' : '打开菜单'"
          @click="open = !open"
        >
          <svg v-if="!open" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  </header>

  <!-- Teleport 到 body：backdrop-filter 会成为 fixed 子元素的包含块 -->
  <Teleport to="body">
    <div v-if="open" class="vw-nav-screen" role="dialog" aria-modal="true" aria-label="菜单">
      <div class="vw-container vw-nav-screen-inner">
        <nav class="vw-nav-screen-links" aria-label="移动端导航">
          <template v-for="item in nav" :key="item.link">
            <a
              v-if="isExternal(item.link)"
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              :class="{ 'is-active': active(item.link) }"
              @click="closeMenu"
            >
              {{ item.text }}
            </a>
            <RouterLink
              v-else
              :to="item.link"
              :class="{ 'is-active': active(item.link) }"
              @click="closeMenu"
            >
              {{ item.text }}
            </RouterLink>
          </template>
        </nav>

        <div class="vw-nav-screen-appearance">
          <span>外观</span>
          <button
            class="vw-icon-btn"
            type="button"
            :aria-pressed="isDark"
            :aria-label="isDark ? '切换到浅色' : '切换到深色'"
            @click="toggle"
          >
            <svg v-if="isDark" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
            </svg>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z" />
            </svg>
          </button>
        </div>

        <div v-if="socialLinks.length" class="vw-nav-screen-socials">
          <a
            v-for="item in socialLinks"
            :key="item.link"
            class="vw-icon-btn"
            :href="item.link"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="socialLabel(item)"
            @click="closeMenu"
          >
            <span class="vw-social-icon">
              <img
                v-if="item.resolvedIcon.kind === 'img'"
                :src="item.resolvedIcon.value"
                alt=""
                width="16"
                height="16"
              >
              <span v-else aria-hidden="true" v-html="item.resolvedIcon.value" />
            </span>
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import BrandMark from '@/components/BrandMark.vue'
import FooterChannels from '@/components/FooterChannels.vue'
import { useSiteConfig } from '@/composables/useSiteConfig'
import { computed } from 'vue'
import type { FooterTextLink, LinkItem } from '@/types/site'

const config = useSiteConfig()

const columns = computed(() => config.footerColumns)
const brand = computed(() => config.brand)
const logo = computed(() => config.logo?.trim() || '')
const logoLink = computed(() => config.logoLink?.trim() || '/')
const logoExternal = computed(() => logoLink.value.startsWith('http'))

function isExternal(link?: string): boolean {
  return Boolean(link && /^https?:\/\//.test(link))
}

function asTextLink(value: string | FooterTextLink | undefined): FooterTextLink | null {
  if (!value) return null
  if (typeof value === 'string') {
    const text = value.trim()
    return text ? { text } : null
  }
  const text = String(value.text ?? '').trim()
  if (!text) return null
  return { text, link: value.link }
}

function qrSrcFrom(image?: string, content?: string): string | undefined {
  const img = image?.trim()
  if (img) return img
  const data = content?.trim()
  if (!data) return undefined
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=10&data=${encodeURIComponent(data)}`
}

const bar = computed(() => config.footerBar)
const copyright = computed(() => asTextLink(bar.value?.copyright))
const beian = computed(() => asTextLink(bar.value?.beian))
const barLinks = computed<LinkItem[]>(() =>
  Array.isArray(bar.value?.links) ? bar.value!.links : [],
)
const showBar = computed(() => Boolean(copyright.value || beian.value || barLinks.value.length))

const contact = computed(() => config.footerContact)
const contactQr = computed(() => qrSrcFrom(contact.value?.qrImage, contact.value?.qrContent))
const contactTitle = computed(() => contact.value?.title?.trim() || '联系我')
const contactNote = computed(() => contact.value?.note?.trim() || '')
const showContact = computed(() => Boolean(contactQr.value))
</script>

<template>
  <footer class="vw-footer">
    <div class="vw-container vw-footer-main">
      <div class="vw-footer-grid" :class="{ 'has-contact': showContact }">
        <div>
          <a
            v-if="logoExternal"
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
          <p>{{ config.footerNote }}</p>
          <FooterChannels :channels="config.footerChannels" :label="config.footerChannelsLabel" />
        </div>
        <div v-for="column in columns" :key="column.title">
          <h3>{{ column.title }}</h3>
          <ul>
            <li v-for="link in column.links" :key="link.link">
              <a v-if="isExternal(link.link)" :href="link.link" target="_blank" rel="noopener noreferrer">{{ link.text }}</a>
              <RouterLink v-else :to="link.link">{{ link.text }}</RouterLink>
            </li>
          </ul>
        </div>
        <div v-if="showContact" class="vw-footer-contact">
          <h3>{{ contactTitle }}</h3>
          <img class="vw-footer-contact-qr" :src="contactQr" :alt="contactTitle" width="132" height="132">
          <p v-if="contactNote">{{ contactNote }}</p>
        </div>
      </div>
    </div>

    <div v-if="showBar" class="vw-footer-bar">
      <div class="vw-container vw-footer-bar-inner">
        <div class="vw-footer-bar-start">
          <a v-if="copyright?.link" class="vw-footer-bar-copy" :href="copyright.link">{{ copyright.text }}</a>
          <span v-else-if="copyright" class="vw-footer-bar-copy">{{ copyright.text }}</span>
        </div>
        <div class="vw-footer-bar-center">
          <a v-if="beian?.link" class="vw-footer-bar-beian" :href="beian.link" target="_blank" rel="noopener noreferrer">
            {{ beian.text }}
          </a>
          <span v-else-if="beian" class="vw-footer-bar-beian">{{ beian.text }}</span>
        </div>
        <div class="vw-footer-bar-end">
          <nav v-if="barLinks.length" class="vw-footer-bar-links" aria-label="页脚链接">
            <template v-for="link in barLinks" :key="link.link">
              <a v-if="isExternal(link.link)" :href="link.link" target="_blank" rel="noopener noreferrer">{{ link.text }}</a>
              <RouterLink v-else :to="link.link">{{ link.text }}</RouterLink>
            </template>
          </nav>
        </div>
      </div>
    </div>
  </footer>
</template>

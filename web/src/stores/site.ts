import { defineStore } from 'pinia'
import { ref } from 'vue'
import { defaultSiteConfig, fetchSiteConfig } from '@/api/site'
import type { SiteConfig } from '@/types/site'

export const useSiteStore = defineStore('site', () => {
  const config = ref<SiteConfig>(defaultSiteConfig)
  const loaded = ref(false)

  async function load(): Promise<void> {
    if (loaded.value) return

    config.value = await fetchSiteConfig()
    loaded.value = true
  }

  return { config, loaded, load }
})

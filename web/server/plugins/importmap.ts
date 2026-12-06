import { importMapJson } from '../../shared/remote-manifest'

/**
 * 把 import map 放在 <head> 最前面：
 * 浏览器要求 import map 出现在任何模块加载之前，否则会被忽略。
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html) => {
    html.head.unshift(`<script type="importmap">${importMapJson}</script>`)
  })
})

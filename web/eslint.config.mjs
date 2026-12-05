// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // 主题组件用 v-html 渲染的是内置 SVG 图标与内联启动脚本，内容不来自用户输入
    'vue/no-v-html': 'off',
    // 主题的可选 props 保持「未传即未定义」，与上游组件签名一致
    'vue/require-default-prop': 'off',
  },
})

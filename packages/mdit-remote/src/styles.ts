import styles from './styles.css?inline'

let injected = false

/**
 * 远程包组件依赖站点的 .vw-* 主题类；这里把同一套样式作为字符串内联进来，
 * 首次 import 时注入一次，md 岛屿（浏览器编译）无需宿主额外加载 CSS。
 */
if (!injected && typeof document !== 'undefined') {
  injected = true
  const marker = 'data-mdit-remote-styles'

  if (!document.querySelector(`style[${marker}]`)) {
    const element = document.createElement('style')
    element.setAttribute(marker, '')
    element.textContent = styles
    document.head.appendChild(element)
  }
}

export interface RemoteInfo {
  name: string
  version: string
  /** 远程模块提供的导出清单，便于宿主侧自检 */
  exports: string[]
}

export const remoteInfo: RemoteInfo = {
  name: '@collected-works/mdit-remote',
  version: '0.1.0',
  exports: ['RemoteBadge', 'RemoteCounter', 'formatDate', 'slugify', 'remoteInfo'],
}

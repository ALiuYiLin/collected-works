export interface AuthSession {
  authenticated: boolean
  login?: string
  avatarUrl?: string
}

/** 当前管理员登录态（SSR 首屏可用，客户端共享同一份状态） */
export function useAuthSession() {
  return useFetch<AuthSession>('/api/auth/session', {
    key: 'auth-session',
    default: () => ({ authenticated: false }),
  })
}

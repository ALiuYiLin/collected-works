const SESSION_COOKIE = 'cw_admin_session'
const SESSION_MAX_AGE = 60 * 60 * 8 // 8 小时

export interface AdminSessionData {
  id: number
  login: string
  avatarUrl?: string
}

/** Nitro（h3）的事件类型；从 getRequestURL 取，避免与其它 h3 版本的类型冲突 */
type ServerEvent = Parameters<typeof getRequestURL>[0]

/**
 * 允许进入管理端的 GitHub 数字 ID 列表：从 NUXT_ADMIN_GITHUB_IDS 读取
 * （逗号分隔，例如 `94053711` 或 `94053711,42485491`），代码里不写死任何账号。
 */
export function adminGithubIds(): number[] {
  const raw = String(useRuntimeConfig().adminGithubIds ?? '')
  return raw
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((id) => Number.isFinite(id) && id > 0)
}

function sessionPassword(): string {
  return String(useRuntimeConfig().sessionPassword ?? '')
}

function sessionOptions(password: string) {
  return {
    name: SESSION_COOKIE,
    password,
    maxAge: SESSION_MAX_AGE,
    cookie: {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: !import.meta.dev,
      path: '/',
    },
  }
}

/** 读取当前管理员会话；未登录 / 未配置密钥时返回 null */
export async function readAdminSession(event: ServerEvent): Promise<AdminSessionData | null> {
  const password = sessionPassword()
  if (!password) return null

  const session = await useSession<AdminSessionData>(event, sessionOptions(password))
  const data = session.data
  return data && typeof data.id === 'number' ? data : null
}

export async function updateAdminSession(event: ServerEvent, data: AdminSessionData): Promise<void> {
  const password = sessionPassword()
  if (!password) {
    throw createError({
      statusCode: 500,
      statusMessage: '缺少会话密钥：请配置 NUXT_SESSION_PASSWORD（建议 32 位以上随机串）',
    })
  }

  const session = await useSession<AdminSessionData>(event, sessionOptions(password))
  await session.update(data)
}

export async function clearAdminSession(event: ServerEvent): Promise<void> {
  const password = sessionPassword()
  if (!password) return

  const session = await useSession<AdminSessionData>(event, sessionOptions(password))
  await session.clear()
}

/** 回调地址：由请求推导，避免本地/线上写两份 */
export function githubCallbackUrl(event: ServerEvent): string {
  return `${getRequestURL(event).origin}/api/auth/github/callback`
}

/** 写接口守卫：未登录直接 401 */
export async function requireAdmin(event: ServerEvent): Promise<AdminSessionData> {
  const session = await readAdminSession(event)
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: '需要管理员登录' })
  }
  return session
}

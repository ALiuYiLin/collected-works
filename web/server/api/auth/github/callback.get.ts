interface GitHubTokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface GitHubUser {
  id: number
  login: string
  avatar_url?: string
}

/** 用 code 换 access_token；网络/配置错误统一转成 502，避免把原始异常抛给用户 */
async function exchangeCode(event: Parameters<typeof getRequestURL>[0], code: string): Promise<string> {
  const config = useRuntimeConfig()

  try {
    const token = await $fetch<GitHubTokenResponse>('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'collected-works-admin',
      },
      body: {
        client_id: config.githubClientId,
        client_secret: config.githubClientSecret,
        code,
        redirect_uri: githubCallbackUrl(event),
      },
    })

    if (!token.access_token) {
      throw createError({
        statusCode: 502,
        statusMessage: `GitHub 换取 token 失败：${token.error_description ?? token.error ?? 'unknown'}`,
      })
    }

    return token.access_token
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    throw createError({
      statusCode: 502,
      statusMessage: `无法连接 GitHub（请检查服务器网络）：${error instanceof Error ? error.message : String(error)}`,
    })
  }
}

async function fetchGitHubUser(accessToken: string): Promise<GitHubUser> {
  try {
    return await $fetch<GitHubUser>('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'collected-works-admin',
      },
    })
  } catch (error) {
    throw createError({
      statusCode: 502,
      statusMessage: `读取 GitHub 用户失败：${error instanceof Error ? error.message : String(error)}`,
    })
  }
}

/**
 * GET /api/auth/github/callback
 * 校验 state → 用 code 换 token → 拉 GitHub 用户 → 只放行 ADMIN_GITHUB_ID。
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)
  const code = typeof query.code === 'string' ? query.code : ''
  const state = typeof query.state === 'string' ? query.state : ''
  const expected = getCookie(event, 'cw_oauth_state')

  deleteCookie(event, 'cw_oauth_state', { path: '/' })

  if (!code || !state || !expected || state !== expected) {
    throw createError({ statusCode: 400, statusMessage: 'OAuth state 校验失败，请重新登录' })
  }

  if (!config.githubClientId || !config.githubClientSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'GitHub OAuth 未配置：请设置 NUXT_GITHUB_CLIENT_ID / NUXT_GITHUB_CLIENT_SECRET',
    })
  }

  const accessToken = await exchangeCode(event, code)
  const user = await fetchGitHubUser(accessToken)

  const allowedIds = adminGithubIds()

  if (!allowedIds.length) {
    throw createError({
      statusCode: 503,
      statusMessage: '未配置管理员账号：请设置 NUXT_ADMIN_GITHUB_IDS（GitHub 数字 ID，逗号分隔）',
    })
  }

  if (!allowedIds.includes(Number(user.id))) {
    console.warn(`[auth] 拒绝 ${user.login}（id=${user.id}），允许的 id=${allowedIds.join(',')}`)
    throw createError({
      statusCode: 403,
      statusMessage: `该 GitHub 账号（${user.login}，ID ${user.id}）没有管理员权限`,
    })
  }

  await updateAdminSession(event, {
    id: Number(user.id),
    login: user.login,
    avatarUrl: user.avatar_url,
  })

  return sendRedirect(event, '/')
})

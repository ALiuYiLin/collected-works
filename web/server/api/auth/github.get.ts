/**
 * GET /api/auth/github
 * 跳转到 GitHub OAuth 授权页（state 存在短时效 httpOnly cookie 里）。
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig()

  if (!config.githubClientId || !config.githubClientSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'GitHub OAuth 未配置：请设置 NUXT_GITHUB_CLIENT_ID / NUXT_GITHUB_CLIENT_SECRET',
    })
  }

  const state = crypto.randomUUID()

  setCookie(event, 'cw_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
    secure: !import.meta.dev,
  })

  const url = new URL('https://github.com/login/oauth/authorize')
  url.searchParams.set('client_id', String(config.githubClientId))
  url.searchParams.set('redirect_uri', githubCallbackUrl(event))
  url.searchParams.set('scope', 'read:user')
  url.searchParams.set('state', state)

  return sendRedirect(event, url.toString())
})

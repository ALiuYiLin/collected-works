/** GET /api/auth/session：前端据此决定「添加作品」是否可用 */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const session = await readAdminSession(event)
  if (!session) return { authenticated: false }

  return {
    authenticated: true,
    login: session.login,
    avatarUrl: session.avatarUrl,
  }
})

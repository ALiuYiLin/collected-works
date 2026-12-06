/** POST /api/auth/logout：清除管理员会话 */
export default defineEventHandler(async (event) => {
  await clearAdminSession(event)
  return { ok: true }
})

export default defineEventHandler(async (event) => {
  const path = event.path
  if (!path.startsWith('/api/')) return
  if (path === '/api/health' || path.startsWith('/api/auth') || path.startsWith('/api/_auth')) return

  const session = await getUserSession(event)
  if (!session.user) {
    throw createError({ statusCode: 401, statusMessage: '로그인이 필요합니다.' })
  }

  ;(event.context as { userId?: string }).userId = session.user.id
})

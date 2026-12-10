import { createError, type H3Event } from 'h3'

export function getUserId(event: H3Event): string {
  const userId = (event.context as { userId?: string }).userId
  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: '로그인이 필요합니다.' })
  }
  return userId
}

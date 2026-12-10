export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  const targetId = getRouterParam(event, 'targetId')
  if (!id || !targetId) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  if (!useRepository().removeLink(id, targetId, getUserId(event))) {
    throw createError({ statusCode: 404, statusMessage: '연결을 찾을 수 없습니다.' })
  }
  return { ok: true }
})

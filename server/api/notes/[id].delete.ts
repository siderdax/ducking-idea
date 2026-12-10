export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  if (!useRepository().deleteNote(id, getUserId(event))) {
    throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  }
  return { ok: true }
})

export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  const noteId = getRouterParam(event, 'noteId')
  if (!id || !noteId) throw createError({ statusCode: 400, statusMessage: '어셈블과 노트 ID가 필요합니다.' })

  if (!useRepository().removeNoteFromAssembly(id, noteId, getUserId(event))) {
    throw createError({ statusCode: 404, statusMessage: '어셈블에 포함된 노트를 찾을 수 없습니다.' })
  }
  return { ok: true }
})

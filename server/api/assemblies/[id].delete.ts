export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '조립 ID가 필요합니다.' })

  if (!useRepository().deleteAssembly(id, getUserId(event))) {
    throw createError({ statusCode: 404, statusMessage: '조립을 찾을 수 없습니다.' })
  }
  return { ok: true }
})

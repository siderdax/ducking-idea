export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  const note = useRepository().getNote(id, getUserId(event))
  if (!note) throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  return note
})

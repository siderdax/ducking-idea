export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  const userId = getUserId(event)
  const note = useRepository().getNote(id, userId)
  if (!note) {
    throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  }

  if (!useRepository().deleteNote(id, userId)) {
    throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  }

  for (const attachment of note.attachments) {
    removeUploadFile(event, attachment.filename)
  }

  return { ok: true }
})

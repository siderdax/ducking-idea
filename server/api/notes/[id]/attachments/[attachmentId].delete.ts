export default defineEventHandler((event) => {
  const noteId = getRouterParam(event, 'id')
  const attachmentId = getRouterParam(event, 'attachmentId')
  if (!noteId || !attachmentId) {
    throw createError({ statusCode: 400, statusMessage: '노트와 사진 ID가 필요합니다.' })
  }

  const attachment = useRepository().deleteAttachment(noteId, attachmentId, getUserId(event))
  if (!attachment) {
    throw createError({ statusCode: 404, statusMessage: '사진을 찾을 수 없습니다.' })
  }

  removeUploadFile(event, attachment.filename)
  return { ok: true }
})

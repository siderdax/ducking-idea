import { createReadStream, existsSync } from 'node:fs'
import { sendStream, setHeader } from 'h3'

export default defineEventHandler((event) => {
  const noteId = getRouterParam(event, 'id')
  const attachmentId = getRouterParam(event, 'attachmentId')
  if (!noteId || !attachmentId) {
    throw createError({ statusCode: 400, statusMessage: '노트와 사진 ID가 필요합니다.' })
  }

  const attachment = useRepository().getAttachment(noteId, attachmentId, getUserId(event))
  if (!attachment) {
    throw createError({ statusCode: 404, statusMessage: '사진을 찾을 수 없습니다.' })
  }

  const path = uploadFilePath(event, attachment.filename)
  if (!existsSync(path)) {
    throw createError({ statusCode: 404, statusMessage: '사진 파일을 찾을 수 없습니다.' })
  }

  setHeader(event, 'Content-Type', attachment.mimeType)
  setHeader(event, 'Cache-Control', 'private, max-age=3600')
  return sendStream(event, createReadStream(path))
})

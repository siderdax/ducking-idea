import { randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const MAX_BYTES = 10 * 1024 * 1024

const IMAGE_TYPES = new Map<string, string>([
  ['image/jpeg', 'jpg'],
  ['image/jpg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif']
])

export default defineEventHandler(async (event) => {
  const noteId = getRouterParam(event, 'id')
  if (!noteId) {
    throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })
  }

  const userId = getUserId(event)
  if (!useRepository().getNote(noteId, userId)) {
    throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  }

  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file' && part.filename && part.data.length > 0)
  if (!file) {
    throw createError({ statusCode: 400, statusMessage: '사진 파일이 필요합니다.' })
  }

  const mimeType = (file.type ?? '').split(';')[0]!.trim()
  const extension = IMAGE_TYPES.get(mimeType)
  if (!extension) {
    throw createError({ statusCode: 400, statusMessage: 'JPG, PNG, WebP, GIF 이미지만 첨부할 수 있습니다.' })
  }

  if (file.data.length > MAX_BYTES) {
    throw createError({ statusCode: 413, statusMessage: '사진은 10MB 이하만 첨부할 수 있습니다.' })
  }

  const filename = `${randomUUID()}.${extension}`
  const directory = ensureUploadsDir(event)
  writeFileSync(join(directory, filename), file.data)

  const attachment = useRepository().addAttachment(noteId, {
    filename,
    mimeType,
    size: file.data.length
  }, userId)

  if (!attachment) {
    removeUploadFile(event, filename)
    throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
  }

  setResponseStatus(event, 201)
  return attachment
})

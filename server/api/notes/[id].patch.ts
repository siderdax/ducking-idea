import { updateNoteSchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  const parsed = updateNoteSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '수정 내용을 확인하세요.', data: parsed.error.flatten() })
  }

  try {
    const note = useRepository().updateNote(id, parsed.data, getUserId(event))
    if (!note) throw createError({ statusCode: 404, statusMessage: '노트를 찾을 수 없습니다.' })
    return note
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    throw createError({ statusCode: 400, statusMessage: (error as Error).message })
  }
})

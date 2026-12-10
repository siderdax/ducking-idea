import { createNoteSchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const parsed = createNoteSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '노트 내용을 확인하세요.', data: parsed.error.flatten() })
  }

  try {
    const note = useRepository().createNote(parsed.data, getUserId(event))
    setResponseStatus(event, 201)
    return note
  } catch (error) {
    throw createError({ statusCode: 400, statusMessage: (error as Error).message })
  }
})

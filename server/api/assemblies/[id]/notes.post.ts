import { assemblyNoteSchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '어셈블 ID가 필요합니다.' })

  const parsed = assemblyNoteSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '추가할 노트를 선택하세요.' })
  }

  if (!useRepository().addNoteToAssembly(id, parsed.data.noteId, getUserId(event))) {
    throw createError({ statusCode: 409, statusMessage: '이미 포함되었거나 추가할 수 없는 노트입니다.' })
  }
  return { ok: true }
})

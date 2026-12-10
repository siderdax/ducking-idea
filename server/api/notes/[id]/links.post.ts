import { linkNoteSchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '노트 ID가 필요합니다.' })

  const parsed = linkNoteSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '연결할 노트를 선택하세요.' })
  }

  if (!useRepository().addLink(id, parsed.data.targetId, getUserId(event))) {
    throw createError({ statusCode: 409, statusMessage: '이미 연결되었거나 연결할 수 없는 노트입니다.' })
  }
  return { ok: true }
})

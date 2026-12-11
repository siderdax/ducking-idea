import { updateAssemblySchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: '어셈블 ID가 필요합니다.' })

  const parsed = updateAssemblySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '수정 내용을 확인하세요.', data: parsed.error.flatten() })
  }

  try {
    const assembly = useRepository().updateAssembly(id, parsed.data, getUserId(event))
    if (!assembly) throw createError({ statusCode: 404, statusMessage: '어셈블을 찾을 수 없습니다.' })
    return assembly
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    throw createError({ statusCode: 400, statusMessage: (error as Error).message })
  }
})

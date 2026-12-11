import { createAssemblySchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const parsed = createAssemblySchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '어셈블 내용을 확인하세요.', data: parsed.error.flatten() })
  }

  try {
    const assembly = useRepository().createAssembly(parsed.data, getUserId(event))
    setResponseStatus(event, 201)
    return assembly
  } catch (error) {
    throw createError({ statusCode: 400, statusMessage: (error as Error).message })
  }
})

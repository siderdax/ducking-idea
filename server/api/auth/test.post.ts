export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  if (!config.authTestMode) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  const body = await readBody(event).catch(() => ({})) as { name?: string } | undefined
  const name = body?.name?.trim() || 'E2E User'

  const dbUser = useRepository().upsertUser({
    provider: 'test',
    providerId: name,
    name,
    email: 'e2e@example.com'
  })

  await setUserSession(event, {
    user: {
      id: dbUser.id,
      provider: dbUser.provider,
      email: dbUser.email,
      name: dbUser.name,
      avatar: dbUser.avatar
    }
  })

  return { user: dbUser }
})

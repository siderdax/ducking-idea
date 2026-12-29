export default defineEventHandler(async (event) => {
  const userId = getUserId(event)
  const config = useRuntimeConfig(event)
  const path = getRouterParam(event, 'path') ?? ''
  const base = String(config.agentUrl).replace(/\/$/, '')

  try {
    const health = await fetch(`${base}/ok`, { signal: AbortSignal.timeout(1000) })
    if (!health.ok) throw new Error('agent unhealthy')
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: '에이전트 서버가 오프라인입니다. 서버를 시작한 뒤 다시 시도하세요.'
    })
  }

  const body = event.method === 'POST' ? await readBody(event).catch(() => undefined) : undefined
  const allowed = await authorizeAgentRequest(event.method, path, body, {
    agentUrl: base,
    assistantId: 'idea_agent',
    userId
  })
  if (!allowed) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  // 브라우저 헤더는 넘기지 않는다. 에이전트 서버는 x- 헤더를 실행 설정에 복사한다.
  const headers: Record<string, string> = { accept: getRequestHeader(event, 'accept') ?? 'application/json' }
  if (allowed.body) headers['content-type'] = 'application/json'

  return sendProxy(event, `${base}/${path}${getRequestURL(event).search}`, {
    fetchOptions: {
      method: event.method,
      headers,
      body: allowed.body && JSON.stringify(allowed.body)
    }
  })
})

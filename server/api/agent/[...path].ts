export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const path = getRouterParam(event, 'path') ?? ''
  const requestUrl = getRequestURL(event)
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

  return proxyRequest(event, `${base}/${path}${requestUrl.search}`)
})

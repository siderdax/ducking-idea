export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const path = getRouterParam(event, 'path') ?? ''
  const requestUrl = getRequestURL(event)
  const base = String(config.agentUrl).replace(/\/$/, '')
  return proxyRequest(event, `${base}/${path}${requestUrl.search}`)
})

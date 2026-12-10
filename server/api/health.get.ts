export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  let agent = false

  try {
    const response = await fetch(`${String(config.agentUrl).replace(/\/$/, '')}/ok`, {
      signal: AbortSignal.timeout(1200)
    })
    agent = response.ok
  } catch {
    agent = false
  }

  return { ok: true, agent }
})

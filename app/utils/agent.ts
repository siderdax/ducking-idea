export function agentApiUrl(origin: string): string {
  return new URL('/api/agent', origin).toString()
}

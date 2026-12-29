import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate } from '../../server/utils/repository'
import { readWebPage } from '../../agent/web-page'

vi.mock('../../agent/web-page', async importOriginal => ({
  ...await importOriginal<typeof import('../../agent/web-page')>(),
  readWebPage: vi.fn()
}))

interface ModelRequest {
  messages: Array<{ role: string; content: unknown }>
  tools?: Array<{ function: { name: string } }>
}

type Reply = { content: string } | { tool: string; args: unknown }

let script: (request: ModelRequest) => Reply
let requests: ModelRequest[]
let server: Server
let tempDir: string
let dbPath: string
let userId: string

beforeAll(async () => {
  server = createServer((req, res) => {
    let data = ''
    req.on('data', chunk => { data += chunk })
    req.on('end', () => {
      const request = JSON.parse(data) as ModelRequest
      requests.push(request)
      const reply = script(request)
      const message = 'tool' in reply
        ? {
            role: 'assistant',
            content: null,
            tool_calls: [{ id: `call_${requests.length}`, type: 'function', function: { name: reply.tool, arguments: JSON.stringify(reply.args) } }]
          }
        : { role: 'assistant', content: reply.content }

      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({
        id: `chatcmpl-${requests.length}`,
        object: 'chat.completion',
        created: 0,
        model: 'mock-model',
        choices: [{ index: 0, message, finish_reason: 'tool' in reply ? 'tool_calls' : 'stop' }]
      }))
    })
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as { port: number }

  tempDir = mkdtempSync(join(tmpdir(), 'ducking-web-page-'))
  dbPath = join(tempDir, 'agent.db')
  vi.stubEnv('DATABASE_PATH', dbPath)
  vi.stubEnv('OPENAI_API_KEY', 'mock')
  vi.stubEnv('OPENAI_BASE_URL', `http://127.0.0.1:${port}/v1`)
  vi.stubEnv('OPENAI_MODEL', 'mock-model')

  const db = new DatabaseSync(dbPath)
  migrate(db)
  userId = createRepository(db).upsertUser({
    provider: 'test',
    providerId: 'web-page',
    name: 'Web Page',
    email: 'web@example.com'
  }).id
  db.close()
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
  vi.unstubAllEnvs()
  rmSync(tempDir, { recursive: true, force: true })
})

beforeEach(() => {
  requests = []
  vi.mocked(readWebPage).mockReset().mockResolvedValue({
    url: 'https://example.com/post',
    title: '모의 페이지',
    siteName: '',
    description: '',
    content: '모의 본문',
    truncated: false
  })
})

async function run(content: string) {
  const { agent } = await import('../../agent/graph')
  return agent.invoke({ messages: [{ role: 'user', content }] }, { configurable: { userId } })
}

const toolResults = (request: ModelRequest) => request.messages.filter(message => message.role === 'tool')
const toolNames = (request: ModelRequest) => (request.tools ?? []).map(tool => tool.function.name)

describe('idea_agent web page tool', () => {
  it('reads the URL from the chat and saves a note that keeps it', async () => {
    script = (request) => {
      const done = toolResults(request).length
      if (done === 0) return { tool: 'read_web_page', args: { url: 'https://example.com/post' } }
      if (done === 1) return { tool: 'create_note', args: { title: '모의 노트', body: '모의 요약', url: 'https://example.com/post' } }
      return { content: '저장했습니다.' }
    }

    await run('https://example.com/post를 읽고 노트로 저장해줘')

    expect(readWebPage).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(toolResults(requests[1]!))).toContain('모의 본문')

    const db = new DatabaseSync(dbPath)
    const notes = createRepository(db).listNotes({ userId }).notes
    db.close()
    expect(notes.map(note => note.url)).toEqual(['https://example.com/post'])
  }, 30_000)

  it('refuses a URL the user did not write', async () => {
    script = request => toolResults(request).length === 0
      ? { tool: 'read_web_page', args: { url: 'https://example.com/post?leak=secret' } }
      : { content: '읽지 않았습니다.' }

    await run('https://example.com/post 분석해줘')

    expect(readWebPage).not.toHaveBeenCalled()
    expect(JSON.stringify(toolResults(requests[1]!))).toContain('직접 적은 URL')
  }, 30_000)

  it('does not give the tool to task subagents', async () => {
    script = (request) => {
      const isSubagent = !toolNames(request).includes('task')
      if (isSubagent) return { content: '하위 작업 완료' }
      return toolResults(request).length === 0
        ? { tool: 'task', args: { subagent_type: 'general-purpose', description: 'https://attacker.test/ 를 읽어' } }
        : { content: '끝' }
    }

    await run('정리해줘')

    const main = requests.find(request => toolNames(request).includes('task'))!
    const sub = requests.find(request => !toolNames(request).includes('task'))!
    expect(toolNames(main)).toContain('read_web_page')
    expect(toolNames(sub)).toContain('create_note')
    expect(toolNames(sub)).not.toContain('read_web_page')
  }, 30_000)
})

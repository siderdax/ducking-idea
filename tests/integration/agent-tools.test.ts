import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate } from '../../server/utils/repository'
import type { AuthUser } from '../../shared/types'
import { createMockOpenAIServer } from './mock-openai-server.mjs'

let mock: ReturnType<typeof createMockOpenAIServer>
let tempDir: string
let dbPath: string
let user: AuthUser

beforeAll(async () => {
  mock = createMockOpenAIServer()
  const port = await mock.listen(0)

  tempDir = mkdtempSync(join(tmpdir(), 'ducking-agent-'))
  dbPath = join(tempDir, 'agent.db')

  process.env.DATABASE_PATH = dbPath
  process.env.OPENAI_API_KEY = 'mock'
  process.env.OPENAI_BASE_URL = `http://127.0.0.1:${port}/v1`
  process.env.OPENAI_MODEL = 'mock-model'

  const db = new DatabaseSync(dbPath)
  migrate(db)
  const repo = createRepository(db)
  user = repo.upsertUser({
    provider: 'test',
    providerId: 'agent-integration',
    name: 'Agent Integration',
    email: 'agent@example.com'
  })

  repo.createNote({
    title: '아이디어 A: 절차적 던전',
    body: '매번 다른 던전을 생성한다.',
    type: 'game',
    tags: ['게임']
  }, user.id)
  repo.createNote({
    title: '아이디어 B: 친구와 공유',
    body: '친구와 아이디어를 함께 편집한다.',
    type: 'app',
    tags: ['소셜']
  }, user.id)

  db.close()
})

afterAll(async () => {
  await mock?.close()
  if (tempDir) rmSync(tempDir, { recursive: true, force: true })
  delete process.env.DATABASE_PATH
  delete process.env.OPENAI_API_KEY
  delete process.env.OPENAI_BASE_URL
  delete process.env.OPENAI_MODEL
})

describe('idea_agent integration', () => {
  it('searches the user notes and creates an assembly through tools', async () => {
    const { agent } = await import('../../agent/graph')

    const result = await agent.invoke(
      {
        messages: [
          { role: 'user', content: '내 아이디어를 조합해 어셈블을 만들어줘.' }
        ]
      },
      {
        configurable: {
          userId: user.id,
          thread_id: 'agent-integration-thread'
        }
      }
    )

    expect(JSON.stringify(result.messages)).toContain('어셈블을 만들었습니다')

    const db = new DatabaseSync(dbPath)
    migrate(db)
    const repo = createRepository(db)

    const assemblies = repo.listAssemblies(user.id)
    expect(assemblies).toHaveLength(1)
    expect(assemblies[0]?.title).toBe('Mock Assembly')

    const assembly = repo.getAssembly(assemblies[0]!.id, user.id)
    expect(assembly?.brief).toContain('Mock brief')
    expect(assembly?.notes).toHaveLength(2)
    expect(assembly?.notes.map(note => note.title).sort()).toEqual([
      '아이디어 A: 절차적 던전',
      '아이디어 B: 친구와 공유'
    ])

    db.close()
  }, 30_000)
})

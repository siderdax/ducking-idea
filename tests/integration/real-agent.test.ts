import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate } from '../../server/utils/repository'
import type { AuthUser } from '../../shared/types'

const enabled = process.env.RUN_REAL_AGENT === '1'

let tempDir: string
let dbPath: string
let user: AuthUser

function loadEnv() {
  const text = readFileSync('.env', 'utf8')
  for (const line of text.split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match) continue
    const [, key, value] = match
    if (!process.env[key]) process.env[key] = value
  }
}

describe.skipIf(!enabled)('real model agent', () => {
  beforeAll(async () => {
    loadEnv()
    tempDir = mkdtempSync(join(tmpdir(), 'ducking-real-agent-'))
    dbPath = join(tempDir, 'agent.db')
    process.env.DATABASE_PATH = dbPath

    const db = new DatabaseSync(dbPath)
    migrate(db)
    const repo = createRepository(db)
    user = repo.upsertUser({
      provider: 'test',
      providerId: 'real-agent',
      name: 'Real Agent',
      email: 'real@example.com'
    })

    repo.createNote({ body: '아이디어 A: 절차적 던전\n매번 다른 던전.' }, user.id)
    repo.createNote({ body: '아이디어 B: 친구와 공유\n함께 편집.' }, user.id)
    db.close()
  }, 30_000)

  afterAll(() => {
    if (tempDir) rmSync(tempDir, { recursive: true, force: true })
  })

  it('uses search_notes with the configured model', async () => {
    const { agent } = await import('../../agent/graph')

    const result = await agent.invoke(
      {
        messages: [
          { role: 'user', content: "내 노트 중 '아이디어'를 검색하고 결과를 짧게 요약해줘." }
        ]
      },
      {
        configurable: {
          userId: user.id,
          thread_id: 'real-agent-thread'
        }
      }
    )

    const serialized = JSON.stringify(result.messages)
    expect(serialized).toContain('search_notes')
    expect(serialized).toMatch(/아이디어 A|아이디어 B/)
  }, 180_000)
})

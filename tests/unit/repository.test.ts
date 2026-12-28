import { beforeEach, describe, expect, it } from 'vitest'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate, type Repository } from '../../server/utils/repository'

let db: DatabaseSync
let repo: Repository

beforeEach(() => {
  db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON')
  migrate(db)
  repo = createRepository(db)
})

describe('notes', () => {
  it('creates a note with defaults and tags', () => {
    const note = repo.createNote({
      title: '  던전 크롤러 아이디어  ',
      body: '매번 다른 던전을 생성한다.',
      type: 'game',
      tags: ['게임', '로그라이크', '게임'],
      url: 'https://www.youtube.com/watch?v=abc123'
    })

    expect(note.title).toBe('던전 크롤러 아이디어')
    expect(note.type).toBe('game')
    expect(note.status).toBe('seed')
    expect(note.favorite).toBe(false)
    expect(note.tags.sort()).toEqual(['게임', '로그라이크'].sort())
    expect(note.url).toBe('https://www.youtube.com/watch?v=abc123')
    expect(note.id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('rejects an empty title and body', () => {
    expect(() => repo.createNote({ title: '   ' })).toThrow()
  })

  it('derives a title from the first body line', () => {
    const note = repo.createNote({ body: '# 첫 줄 제목\n본문 내용' })
    expect(note.title).toBe('첫 줄 제목')
  })

  it('lists, searches and filters notes', () => {
    repo.createNote({ title: '던전 생성기', body: '절차적 던전', type: 'game', tags: ['게임'] })
    repo.createNote({ title: '할 일 앱', body: '빠른 캡처', type: 'app', tags: ['생산성'] })
    repo.createNote({ title: '보스 패턴', body: '던전 보스', type: 'mechanic', status: 'incubating', tags: ['게임'] })

    expect(repo.listNotes({}).total).toBe(3)
    expect(repo.listNotes({ q: '던전' }).notes.map(n => n.title).sort()).toEqual(['던전 생성기', '보스 패턴'].sort())
    expect(repo.listNotes({ type: 'app' }).notes).toHaveLength(1)
    expect(repo.listNotes({ status: 'incubating' }).notes[0]?.title).toBe('보스 패턴')
    expect(repo.listNotes({ tag: '게임' }).notes).toHaveLength(2)
  })

  it('escapes LIKE wildcards in search', () => {
    repo.createNote({ title: '100% 재미있는 게임' })
    repo.createNote({ title: '그냥 게임' })
    expect(repo.listNotes({ q: '100%' }).notes).toHaveLength(1)
    expect(repo.listNotes({ q: '%' }).notes).toHaveLength(1)
  })

  it('updates fields and replaces tags', () => {
    const note = repo.createNote({ title: '초안', tags: ['old'] })
    const updated = repo.updateNote(note.id, {
      title: '완성된 아이디어',
      status: 'validating',
      tags: ['new', 'idea'],
      favorite: true
    })

    expect(updated.title).toBe('완성된 아이디어')
    expect(updated.status).toBe('validating')
    expect(updated.favorite).toBe(true)
    expect(updated.tags.sort()).toEqual(['idea', 'new'].sort())
    expect(repo.listNotes({ tag: 'old' }).total).toBe(0)
  })

  it('stores and deletes note attachments', () => {
    const note = repo.createNote({ title: '사진 노트' })
    const attachment = repo.addAttachment(note.id, {
      filename: 'photo.jpg',
      mimeType: 'image/jpeg',
      size: 1234
    })

    expect(attachment).not.toBeNull()
    expect(attachment!.url).toBe(`/api/notes/${note.id}/attachments/${attachment!.id}/file`)
    expect(repo.getNote(note.id)?.attachments).toHaveLength(1)
    expect(repo.getAttachment(note.id, attachment!.id)?.filename).toBe('photo.jpg')

    expect(repo.deleteAttachment(note.id, attachment!.id)?.filename).toBe('photo.jpg')
    expect(repo.getNote(note.id)?.attachments).toHaveLength(0)
  })

  it('returns note detail with links, backlinks and related notes', () => {
    const a = repo.createNote({ title: 'A', tags: ['공통'] })
    const b = repo.createNote({ title: 'B', tags: ['공통'] })
    const c = repo.createNote({ title: 'C', tags: ['공통'] })

    expect(repo.addLink(a.id, b.id)).toBe(true)
    expect(repo.addLink(c.id, a.id)).toBe(true)

    const detail = repo.getNote(a.id)
    expect(detail?.links.map(n => n.id)).toEqual([b.id])
    expect(detail?.backlinks.map(n => n.id)).toEqual([c.id])
    expect(detail?.related.map(n => n.id).sort()).toEqual([b.id, c.id].sort())
  })

  it('does not create duplicate or self links', () => {
    const a = repo.createNote({ title: 'A' })
    const b = repo.createNote({ title: 'B' })
    expect(repo.addLink(a.id, b.id)).toBe(true)
    expect(repo.addLink(a.id, b.id)).toBe(false)
    expect(repo.addLink(a.id, a.id)).toBe(false)
    expect(repo.addLink('missing', b.id)).toBe(false)
  })

  it('removes links', () => {
    const a = repo.createNote({ title: 'A' })
    const b = repo.createNote({ title: 'B' })
    repo.addLink(a.id, b.id)
    expect(repo.removeLink(a.id, b.id)).toBe(true)
    expect(repo.getNote(a.id)?.links).toHaveLength(0)
  })

  it('deletes a note and cascades links and tags', () => {
    const a = repo.createNote({ title: 'A', tags: ['태그'] })
    const b = repo.createNote({ title: 'B', tags: ['태그'] })
    repo.addLink(a.id, b.id)
    expect(repo.deleteNote(a.id)).toBe(true)

    expect(repo.getNote(a.id)).toBeNull()
    expect(repo.getNote(b.id)?.backlinks).toHaveLength(0)
    expect(repo.listNotes({ tag: '태그' }).notes.map(n => n.id)).toEqual([b.id])
  })

  it('toggles favorite through update', () => {
    const note = repo.createNote({ title: '즐겨찾기' })
    expect(repo.updateNote(note.id, { favorite: true }).favorite).toBe(true)
    expect(repo.listNotes({ favorite: true }).total).toBe(1)
  })

  it('returns tags with counts and excludes orphan tags', () => {
    const note = repo.createNote({ title: 'A', tags: ['게임', '앱'] })
    repo.createNote({ title: 'B', tags: ['게임'] })
    repo.updateNote(note.id, { tags: ['앱'] })

    expect(repo.listTags()).toEqual([
      { name: '게임', count: 1 },
      { name: '앱', count: 1 }
    ].sort((x, y) => y.count - x.count || x.name.localeCompare(y.name)))
  })

  it('returns a random note', () => {
    expect(repo.getRandomNote()).toBeNull()
    const note = repo.createNote({ title: '유일한 노트' })
    expect(repo.getRandomNote()?.id).toBe(note.id)
  })
})

describe('note location', () => {
  it('stores the location, including zero coordinates', () => {
    const location = { latitude: 0, longitude: 127.0276, accuracy: 12.5 }
    const note = repo.createNote({ body: '현장 메모', location })
    expect(repo.getNote(note.id)?.location).toEqual(location)

    repo.updateNote(note.id, { body: '수정' })
    expect(repo.getNote(note.id)?.location).toEqual(location)
    expect(repo.listNotes().notes[0]).not.toHaveProperty('location')
  })

  it('is null when no location is given', () => {
    const note = repo.createNote({ body: '위치 없음' })
    expect(repo.getNote(note.id)?.location).toBeNull()
  })

  it('migrates existing notes to the no-location state', () => {
    const legacy = new DatabaseSync(':memory:')
    legacy.exec(`
      CREATE TABLE notes (
        id TEXT PRIMARY KEY, user_id TEXT NOT NULL DEFAULT 'local', title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '', type TEXT NOT NULL DEFAULT 'idea',
        status TEXT NOT NULL DEFAULT 'seed', favorite INTEGER NOT NULL DEFAULT 0,
        url TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      INSERT INTO notes (id, title, body, created_at, updated_at)
      VALUES ('old', '기존 노트', '본문', '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z');
    `)
    migrate(legacy)
    migrate(legacy)

    const old = createRepository(legacy).getNote('old')
    expect(old).toMatchObject({ title: '기존 노트', body: '본문', updatedAt: '2026-12-01T00:00:00.000Z' })
    expect(old?.location).toBeNull()
  })
})

describe('stats', () => {
  it('aggregates counts', () => {
    const a = repo.createNote({ title: 'A', status: 'seed', favorite: true, tags: ['태그'] })
    repo.createNote({ title: 'B', status: 'building' })
    const c = repo.createNote({ title: 'C', status: 'building' })
    repo.addLink(c.id, a.id)
    repo.createAssembly({ title: '어셈블', noteIds: [c.id] })

    const stats = repo.getStats()
    expect(stats.totalNotes).toBe(3)
    expect(stats.byStatus.seed).toBe(1)
    expect(stats.byStatus.building).toBe(2)
    expect(stats.favorites).toBe(1)
    expect(stats.assemblies).toBe(1)
    expect(stats.links).toBe(1)
    expect(stats.tags).toBe(1)
  })
})

describe('assemblies', () => {
  it('creates, lists, reads, updates and deletes an assembly', () => {
    const a = repo.createNote({ title: '아이디어 A' })
    const b = repo.createNote({ title: '아이디어 B' })

    const assembly = repo.createAssembly({
      title: '  던전 + 소셜 앱  ',
      summary: '두 아이디어를 합친다.',
      noteIds: [a.id, b.id]
    })

    expect(assembly.title).toBe('던전 + 소셜 앱')
    expect(assembly.status).toBe('draft')
    expect(assembly.notes.map(n => n.id).sort()).toEqual([a.id, b.id].sort())
    expect(repo.listAssemblies()).toHaveLength(1)
    expect(repo.listAssemblies()[0]?.noteCount).toBe(2)

    const updated = repo.updateAssembly(assembly.id, {
      status: 'active',
      brief: '## 문제\n재미있는 조합'
    })
    expect(updated.status).toBe('active')
    expect(updated.brief).toContain('재미있는 조합')

    const c = repo.createNote({ title: '아이디어 C' })
    expect(repo.addNoteToAssembly(assembly.id, c.id)).toBe(true)
    expect(repo.addNoteToAssembly(assembly.id, c.id)).toBe(false)
    expect(repo.getAssembly(assembly.id)?.notes).toHaveLength(3)

    expect(repo.removeNoteFromAssembly(assembly.id, c.id)).toBe(true)
    expect(repo.getAssembly(assembly.id)?.notes).toHaveLength(2)

    expect(repo.deleteAssembly(assembly.id)).toBe(true)
    expect(repo.getAssembly(assembly.id)).toBeNull()
  })

  it('ignores unknown note ids when creating an assembly', () => {
    const a = repo.createNote({ title: 'A' })
    const assembly = repo.createAssembly({ title: '어셈블', noteIds: [a.id, 'missing'] })
    expect(assembly.notes.map(n => n.id)).toEqual([a.id])
  })
})

describe('export', () => {
  it('returns all data', () => {
    const a = repo.createNote({ title: 'A' })
    const b = repo.createNote({ title: 'B' })
    repo.addLink(a.id, b.id)
    repo.createAssembly({ title: '어셈블', noteIds: [a.id] })
    repo.addAttachment(a.id, { filename: 'photo.jpg', mimeType: 'image/jpeg', size: 1234 })

    const data = repo.exportData()
    expect(data.notes).toHaveLength(2)
    expect(data.links).toHaveLength(1)
    expect(data.assemblies).toHaveLength(1)
    expect(data.attachments).toHaveLength(1)
    expect(data.exportedAt).toMatch(/T/)
  })
})

describe('users and user scoping', () => {
  it('upserts a user by provider identity', () => {
    const user = repo.upsertUser({
      provider: 'github',
      providerId: '12345',
      email: 'alice@example.com',
      name: 'Alice',
      avatar: 'https://example.com/alice.png'
    })

    expect(user.id).toBe('github:12345')
    expect(user.provider).toBe('github')
    expect(user.name).toBe('Alice')

    const updated = repo.upsertUser({
      provider: 'github',
      providerId: '12345',
      name: 'Alice Kim'
    })

    expect(updated.id).toBe(user.id)
    expect(updated.name).toBe('Alice Kim')
    expect(updated.email).toBe('alice@example.com')
    expect(repo.getUser(user.id)?.avatar).toBe('https://example.com/alice.png')
  })

  it('scopes notes, links and stats by user', () => {
    const a = repo.createNote({ title: 'A', tags: ['공통'] }, 'user-a')
    const b = repo.createNote({ title: 'B', tags: ['공통'] }, 'user-b')

    expect(repo.listNotes({ userId: 'user-a' }).notes.map(note => note.id)).toEqual([a.id])
    expect(repo.listNotes({ userId: 'user-b' }).notes.map(note => note.id)).toEqual([b.id])
    expect(repo.getNote(b.id, 'user-a')).toBeNull()
    expect(repo.updateNote(b.id, { title: 'X' }, 'user-a')).toBeNull()
    expect(repo.deleteNote(b.id, 'user-a')).toBe(false)
    expect(repo.addLink(a.id, b.id, 'user-a')).toBe(false)

    expect(repo.getStats('user-a').totalNotes).toBe(1)
    expect(repo.listTags('user-a')).toEqual([{ name: '공통', count: 1 }])
    expect(repo.getRandomNote('user-a')?.id).toBe(a.id)
  })

  it('scopes assemblies by user', () => {
    const a = repo.createNote({ title: 'A' }, 'user-a')
    const assembly = repo.createAssembly({ title: '어셈블', noteIds: [a.id] }, 'user-a')

    expect(repo.listAssemblies('user-a')).toHaveLength(1)
    expect(repo.listAssemblies('user-b')).toHaveLength(0)
    expect(repo.getAssembly(assembly.id, 'user-b')).toBeNull()
    expect(repo.updateAssembly(assembly.id, { title: 'X' }, 'user-b')).toBeNull()
    expect(repo.addNoteToAssembly(assembly.id, a.id, 'user-b')).toBe(false)
    expect(repo.deleteAssembly(assembly.id, 'user-b')).toBe(false)
  })

  it('scopes exports by user', () => {
    repo.createNote({ title: 'A' }, 'user-a')
    repo.createNote({ title: 'B' }, 'user-b')

    const data = repo.exportData('user-a')
    expect(data.notes).toHaveLength(1)
    expect((data.notes[0] as { title: string }).title).toBe('A')
  })
})

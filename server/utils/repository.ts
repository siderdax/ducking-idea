import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import {
  ASSEMBLY_STATUSES,
  NOTE_STATUSES,
  NOTE_TYPES,
  type Assembly,
  type AssemblyStatus,
  type AssemblySummary,
  type AuthUser,
  type CreateAssemblyInput,
  type CreateNoteInput,
  type ExportPayload,
  type Note,
  type NoteAttachment,
  type NoteDetail,
  type NoteFilters,
  type NoteLocation,
  type NotePhoto,
  type NoteStatus,
  type NoteSummary,
  type NoteType,
  type Stats,
  type TagCount,
  type UpdateAssemblyInput,
  type UpdateNoteInput,
  type UpsertUserInput
} from '../../shared/types'

type Row = Record<string, unknown>

function now() {
  return new Date().toISOString()
}

function assertTitle(title: string) {
  const trimmed = title.trim()
  if (!trimmed) throw new Error('제목을 입력하세요.')
  if (trimmed.length > 200) throw new Error('제목은 200자 이하로 입력하세요.')
  return trimmed
}

function deriveTitle(body: string) {
  const firstLine = body
    .trim()
    .split('\n')
    .map(line => line.trim())
    .find(Boolean) ?? ''

  return firstLine
    .replace(/^#+\s*/, '')
    .replace(/^[-*+]\s+/, '')
    .slice(0, 80)
    .trim()
}

function assertType(type: string): asserts type is NoteType {
  if (!NOTE_TYPES.includes(type as NoteType)) throw new Error(`알 수 없는 노트 유형: ${type}`)
}

function assertStatus(status: string): asserts status is NoteStatus {
  if (!NOTE_STATUSES.includes(status as NoteStatus)) throw new Error(`알 수 없는 상태: ${status}`)
}

function assertAssemblyStatus(status: string): asserts status is AssemblyStatus {
  if (!ASSEMBLY_STATUSES.includes(status as AssemblyStatus)) throw new Error(`알 수 없는 어셈블 상태: ${status}`)
}

function normalizeTags(tags: string[] | undefined) {
  const seen = new Set<string>()
  return (tags ?? [])
    .map(tag => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLocaleLowerCase('ko')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 10)
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, char => `\\${char}`)
}

function asString(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function toNoteSummary(row: Row, tags: string[]): NoteSummary {
  return {
    id: asString(row.id),
    title: asString(row.title),
    type: asString(row.type) as NoteType,
    status: asString(row.status) as NoteStatus,
    favorite: Boolean(row.favorite),
    tags,
    url: asString(row.url),
    updatedAt: asString(row.updatedAt)
  }
}

function toNote(row: Row, tags: string[], photos: NotePhoto[] = []): Note {
  return {
    ...toNoteSummary(row, tags),
    photos,
    body: asString(row.body),
    createdAt: asString(row.createdAt),
    linkCount: Number(row.linkCount ?? 0),
    backlinkCount: Number(row.backlinkCount ?? 0)
  }
}

function toNoteLocation(row: Row): NoteLocation | null {
  if (typeof row.latitude !== 'number' || typeof row.longitude !== 'number') return null
  return {
    latitude: row.latitude,
    longitude: row.longitude,
    accuracy: typeof row.locationAccuracy === 'number' ? row.locationAccuracy : null
  }
}

function toNoteAttachment(row: Row): NoteAttachment {
  const noteId = asString(row.noteId)
  const id = asString(row.id)

  return {
    id,
    noteId,
    filename: asString(row.filename),
    mimeType: asString(row.mimeType),
    size: Number(row.size ?? 0),
    createdAt: asString(row.createdAt),
    url: `/api/notes/${noteId}/attachments/${id}/file`
  }
}

function toAssemblySummary(row: Row): AssemblySummary {
  return {
    id: asString(row.id),
    title: asString(row.title),
    summary: asString(row.summary),
    status: asString(row.status) as AssemblyStatus,
    noteCount: Number(row.noteCount ?? 0),
    createdAt: asString(row.createdAt),
    updatedAt: asString(row.updatedAt)
  }
}

const NOTE_COLUMNS = `
  n.id, n.title, n.body, n.type, n.status, n.favorite, n.url,
  n.created_at AS createdAt, n.updated_at AS updatedAt,
  (SELECT COUNT(*) FROM links l WHERE l.source_id = n.id) AS linkCount,
  (SELECT COUNT(*) FROM links l WHERE l.target_id = n.id) AS backlinkCount
`

const SUMMARY_COLUMNS = `
  n.id, n.title, n.type, n.status, n.favorite, n.url,
  n.updated_at AS updatedAt
`

const ATTACHMENT_COLUMNS = `
  a.id, a.note_id AS noteId, a.filename, a.mime_type AS mimeType,
  a.size, a.created_at AS createdAt
`

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Row[]
  if (!columns.some(row => row.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

export function migrate(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      provider_id TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL DEFAULT '',
      avatar TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (provider, provider_id)
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT 'local',
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'idea',
      status TEXT NOT NULL DEFAULT 'seed',
      favorite INTEGER NOT NULL DEFAULT 0,
      url TEXT NOT NULL DEFAULT '',
      latitude REAL,
      longitude REAL,
      location_accuracy REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE
    );

    CREATE TABLE IF NOT EXISTS note_tags (
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (note_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS links (
      source_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      target_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (source_id, target_id),
      CHECK (source_id <> target_id)
    );

    CREATE TABLE IF NOT EXISTS note_attachments (
      id TEXT PRIMARY KEY,
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assemblies (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT 'local',
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      brief TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assembly_notes (
      assembly_id TEXT NOT NULL REFERENCES assemblies(id) ON DELETE CASCADE,
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      PRIMARY KEY (assembly_id, note_id)
    );

    CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_notes_type ON notes(type);
    CREATE INDEX IF NOT EXISTS idx_notes_status ON notes(status);
    CREATE INDEX IF NOT EXISTS idx_assemblies_user ON assemblies(user_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_links_target ON links(target_id);
    CREATE INDEX IF NOT EXISTS idx_note_tags_tag ON note_tags(tag_id);
    CREATE INDEX IF NOT EXISTS idx_note_attachments_note ON note_attachments(note_id);
    CREATE INDEX IF NOT EXISTS idx_assembly_notes_note ON assembly_notes(note_id);
  `)

  ensureColumn(db, 'notes', 'user_id', "TEXT NOT NULL DEFAULT 'local'")
  ensureColumn(db, 'assemblies', 'user_id', "TEXT NOT NULL DEFAULT 'local'")
  // 기존 노트는 NULL, 즉 "위치 정보 없음" 상태가 된다.
  ensureColumn(db, 'notes', 'latitude', 'REAL')
  ensureColumn(db, 'notes', 'longitude', 'REAL')
  ensureColumn(db, 'notes', 'location_accuracy', 'REAL')
}

export interface Repository {
  upsertUser(input: UpsertUserInput): AuthUser
  getUser(id: string): AuthUser | null
  createNote(input: CreateNoteInput, userId?: string): Note
  listNotes(filters?: NoteFilters): { notes: Note[]; total: number }
  getNote(id: string, userId?: string): NoteDetail | null
  updateNote(id: string, input: UpdateNoteInput, userId?: string): Note | null
  deleteNote(id: string, userId?: string): boolean
  addAttachment(
    noteId: string,
    input: { filename: string; mimeType: string; size: number },
    userId?: string
  ): NoteAttachment | null
  getAttachment(noteId: string, attachmentId: string, userId?: string): NoteAttachment | null
  deleteAttachment(noteId: string, attachmentId: string, userId?: string): NoteAttachment | null
  addLink(sourceId: string, targetId: string, userId?: string): boolean
  removeLink(sourceId: string, targetId: string, userId?: string): boolean
  listTags(userId?: string): TagCount[]
  getStats(userId?: string): Stats
  getRandomNote(userId?: string): Note | null
  createAssembly(input: CreateAssemblyInput, userId?: string): Assembly
  listAssemblies(userId?: string): AssemblySummary[]
  getAssembly(id: string, userId?: string): Assembly | null
  updateAssembly(id: string, input: UpdateAssemblyInput, userId?: string): Assembly | null
  deleteAssembly(id: string, userId?: string): boolean
  addNoteToAssembly(assemblyId: string, noteId: string, userId?: string): boolean
  removeNoteFromAssembly(assemblyId: string, noteId: string, userId?: string): boolean
  exportData(userId?: string): ExportPayload
}

export function createRepository(db: DatabaseSync): Repository {
  function transaction<T>(fn: () => T): T {
    db.exec('BEGIN')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function cleanupTags() {
    db.prepare('DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM note_tags)').run()
  }

  function tagsFor(noteIds: string[]): Map<string, string[]> {
    const map = new Map<string, string[]>()
    if (!noteIds.length) return map
    const placeholders = noteIds.map(() => '?').join(', ')
    const rows = db.prepare(`
      SELECT nt.note_id AS noteId, t.name
      FROM note_tags nt
      JOIN tags t ON t.id = nt.tag_id
      WHERE nt.note_id IN (${placeholders})
      ORDER BY t.name COLLATE NOCASE ASC
    `).all(...noteIds) as Row[]

    for (const row of rows) {
      const noteId = asString(row.noteId)
      const list = map.get(noteId) ?? []
      list.push(asString(row.name))
      map.set(noteId, list)
    }
    return map
  }

  function attachmentsFor(noteId: string): NoteAttachment[] {
    const rows = db.prepare(`
      SELECT ${ATTACHMENT_COLUMNS}
      FROM note_attachments a
      WHERE a.note_id = ?
      ORDER BY a.created_at ASC
    `).all(noteId) as Row[]

    return rows.map(toNoteAttachment)
  }

  const MAX_CARD_PHOTOS = 6

  function photosFor(noteIds: string[]): Map<string, NotePhoto[]> {
    const map = new Map<string, NotePhoto[]>()
    if (!noteIds.length) return map
    const placeholders = noteIds.map(() => '?').join(', ')
    const rows = db.prepare(`
      SELECT a.id, a.note_id AS noteId
      FROM note_attachments a
      WHERE a.note_id IN (${placeholders})
      ORDER BY a.created_at ASC
    `).all(...noteIds) as Row[]

    for (const row of rows) {
      const noteId = asString(row.noteId)
      const id = asString(row.id)
      const list = map.get(noteId) ?? []
      if (list.length < MAX_CARD_PHOTOS) {
        list.push({ id, url: `/api/notes/${noteId}/attachments/${id}/file` })
        map.set(noteId, list)
      }
    }
    return map
  }

  function setTags(noteId: string, tags: string[]) {
    db.prepare('DELETE FROM note_tags WHERE note_id = ?').run(noteId)
    const insertTag = db.prepare('INSERT INTO tags (name) VALUES (?) ON CONFLICT(name) DO NOTHING')
    const selectTag = db.prepare('SELECT id FROM tags WHERE name = ? COLLATE NOCASE')
    const linkTag = db.prepare('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES (?, ?)')

    for (const tag of tags) {
      insertTag.run(tag)
      const row = selectTag.get(tag) as Row | undefined
      if (row) linkTag.run(noteId, Number(row.id))
    }
    cleanupTags()
  }

  function getSummaries(rows: Row[]): NoteSummary[] {
    const tags = tagsFor(rows.map(row => asString(row.id)))
    return rows.map(row => toNoteSummary(row, tags.get(asString(row.id)) ?? []))
  }

  function upsertUser(input: UpsertUserInput): AuthUser {
    const provider = input.provider.trim()
    const providerId = input.providerId.trim()
    if (!provider || !providerId) throw new Error('사용자 식별자가 필요합니다.')

    const id = `${provider}:${providerId}`
    const timestamp = now()

    db.prepare(`
      INSERT INTO users (id, provider, provider_id, email, name, avatar, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(provider, provider_id) DO UPDATE SET
        email = COALESCE(NULLIF(excluded.email, ''), users.email),
        name = COALESCE(NULLIF(excluded.name, ''), users.name),
        avatar = COALESCE(NULLIF(excluded.avatar, ''), users.avatar),
        updated_at = excluded.updated_at
    `).run(
      id,
      provider,
      providerId,
      input.email ?? '',
      input.name ?? '',
      input.avatar ?? '',
      timestamp,
      timestamp
    )

    return getUser(id) as AuthUser
  }

  function getUser(id: string): AuthUser | null {
    const row = db.prepare(`
      SELECT id, provider, provider_id AS providerId, email, name, avatar
      FROM users
      WHERE id = ?
    `).get(id) as Row | undefined
    if (!row) return null

    return {
      id: asString(row.id),
      provider: asString(row.provider),
      providerId: asString(row.providerId),
      email: asString(row.email),
      name: asString(row.name),
      avatar: asString(row.avatar)
    }
  }

  function createNote(input: CreateNoteInput, userId = 'local'): Note {
    const body = input.body ?? ''
    const title = (input.title ?? '').trim() || deriveTitle(body)
    if (!title) throw new Error('메모를 입력하세요.')

    const type = input.type ?? 'idea'
    const status = input.status ?? 'seed'
    assertType(type)
    assertStatus(status)

    const id = randomUUID()
    const timestamp = now()
    const tags = normalizeTags(input.tags)

    transaction(() => {
      db.prepare(`
        INSERT INTO notes (
          id, user_id, title, body, type, status, favorite, url,
          latitude, longitude, location_accuracy, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        userId,
        title,
        body,
        type,
        status,
        input.favorite ? 1 : 0,
        input.url ?? '',
        input.location?.latitude ?? null,
        input.location?.longitude ?? null,
        input.location?.accuracy ?? null,
        timestamp,
        timestamp
      )
      setTags(id, tags)
    })

    return getNote(id, userId) as Note
  }

  function listNotes(filters: NoteFilters = {}) {
    const conditions: string[] = []
    const params: unknown[] = []

    if (filters.userId) {
      conditions.push('n.user_id = ?')
      params.push(filters.userId)
    }
    if (filters.q?.trim()) {
      const like = `%${escapeLike(filters.q.trim())}%`
      conditions.push(`(n.title LIKE ? ESCAPE '\\' OR n.body LIKE ? ESCAPE '\\' OR n.url LIKE ? ESCAPE '\\')`)
      params.push(like, like, like)
    }
    if (filters.type) {
      assertType(filters.type)
      conditions.push('n.type = ?')
      params.push(filters.type)
    }
    if (filters.status) {
      assertStatus(filters.status)
      conditions.push('n.status = ?')
      params.push(filters.status)
    }
    if (filters.tag?.trim()) {
      conditions.push(`EXISTS (
        SELECT 1 FROM note_tags nt
        JOIN tags t ON t.id = nt.tag_id
        WHERE nt.note_id = n.id AND t.name = ? COLLATE NOCASE
      )`)
      params.push(filters.tag.trim())
    }
    if (typeof filters.favorite === 'boolean') {
      conditions.push('n.favorite = ?')
      params.push(filters.favorite ? 1 : 0)
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
    const order = filters.sort === 'title_asc'
      ? 'ORDER BY n.title COLLATE NOCASE ASC'
      : filters.sort === 'created_desc'
        ? 'ORDER BY n.created_at DESC, n.rowid DESC'
        : 'ORDER BY n.updated_at DESC, n.rowid DESC'

    const limit = Math.min(Math.max(filters.limit ?? 50, 1), 200)
    const offset = Math.max(filters.offset ?? 0, 0)

    const totalRow = db.prepare(`SELECT COUNT(*) AS total FROM notes n ${where}`).get(...params) as Row
    const rows = db.prepare(`
      SELECT ${NOTE_COLUMNS}
      FROM notes n
      ${where}
      ${order}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset) as Row[]

    const ids = rows.map(row => asString(row.id))
    const tags = tagsFor(ids)
    const photos = photosFor(ids)
    return {
      notes: rows.map(row => toNote(row, tags.get(asString(row.id)) ?? [], photos.get(asString(row.id)) ?? [])),
      total: Number(totalRow.total ?? 0)
    }
  }

  function getNote(id: string, userId?: string): NoteDetail | null {
    const conditions = ['n.id = ?']
    const params: unknown[] = [id]
    if (userId) {
      conditions.push('n.user_id = ?')
      params.push(userId)
    }

    const row = db.prepare(`
      SELECT ${NOTE_COLUMNS},
        n.latitude, n.longitude, n.location_accuracy AS locationAccuracy
      FROM notes n
      WHERE ${conditions.join(' AND ')}
    `).get(...params) as Row | undefined
    if (!row) return null

    const tags = tagsFor([id]).get(id) ?? []
    const note = toNote(row, tags, photosFor([id]).get(id) ?? [])

    const userCondition = userId ? 'AND n.user_id = ?' : ''
    const userParams = userId ? [userId] : []

    const links = db.prepare(`
      SELECT ${SUMMARY_COLUMNS}
      FROM links l
      JOIN notes n ON n.id = l.target_id
      WHERE l.source_id = ? ${userCondition}
      ORDER BY n.updated_at DESC
    `).all(id, ...userParams) as Row[]

    const backlinks = db.prepare(`
      SELECT ${SUMMARY_COLUMNS}
      FROM links l
      JOIN notes n ON n.id = l.source_id
      WHERE l.target_id = ? ${userCondition}
      ORDER BY n.updated_at DESC
    `).all(id, ...userParams) as Row[]

    const related = db.prepare(`
      SELECT DISTINCT ${SUMMARY_COLUMNS}
      FROM notes n
      JOIN note_tags nt ON nt.note_id = n.id
      WHERE nt.tag_id IN (SELECT tag_id FROM note_tags WHERE note_id = ?)
        AND n.id <> ? ${userCondition}
      ORDER BY n.updated_at DESC
      LIMIT 5
    `).all(id, id, ...userParams) as Row[]

    return {
      ...note,
      location: toNoteLocation(row),
      attachments: attachmentsFor(id),
      links: getSummaries(links),
      backlinks: getSummaries(backlinks),
      related: getSummaries(related)
    }
  }

  function updateNote(id: string, input: UpdateNoteInput, userId?: string): Note | null {
    const existingConditions = ['id = ?']
    const existingParams: unknown[] = [id]
    if (userId) {
      existingConditions.push('user_id = ?')
      existingParams.push(userId)
    }
    const existing = db.prepare(`SELECT id, title, body FROM notes WHERE ${existingConditions.join(' AND ')}`).get(...existingParams) as Row | undefined
    if (!existing) return null

    const sets: string[] = []
    const params: unknown[] = []

    const nextBody = input.body ?? asString(existing.body)
    if (input.title !== undefined || input.body !== undefined) {
      const nextTitle = input.title !== undefined
        ? (input.title.trim() || deriveTitle(nextBody))
        : deriveTitle(nextBody)
      if (!nextTitle) throw new Error('메모를 입력하세요.')
      sets.push('title = ?')
      params.push(nextTitle)
    }
    if (input.body !== undefined) {
      sets.push('body = ?')
      params.push(input.body)
    }
    if (input.type !== undefined) {
      assertType(input.type)
      sets.push('type = ?')
      params.push(input.type)
    }
    if (input.status !== undefined) {
      assertStatus(input.status)
      sets.push('status = ?')
      params.push(input.status)
    }
    if (input.favorite !== undefined) {
      sets.push('favorite = ?')
      params.push(input.favorite ? 1 : 0)
    }
    if (input.url !== undefined) {
      sets.push('url = ?')
      params.push(input.url)
    }

    transaction(() => {
      if (sets.length) {
        sets.push('updated_at = ?')
        params.push(now())
        const where = userId ? 'WHERE id = ? AND user_id = ?' : 'WHERE id = ?'
        db.prepare(`UPDATE notes SET ${sets.join(', ')} ${where}`).run(...params, id, ...(userId ? [userId] : []))
      }
      if (input.tags !== undefined) {
        setTags(id, normalizeTags(input.tags))
        if (!sets.length) {
          db.prepare('UPDATE notes SET updated_at = ? WHERE id = ?').run(now(), id)
        }
      }
    })

    return getNote(id, userId) as Note
  }

  function deleteNote(id: string, userId?: string): boolean {
    const where = userId ? 'WHERE id = ? AND user_id = ?' : 'WHERE id = ?'
    const result = db.prepare(`DELETE FROM notes ${where}`).run(id, ...(userId ? [userId] : []))
    cleanupTags()
    return Number(result.changes) > 0
  }

  function addAttachment(
    noteId: string,
    input: { filename: string; mimeType: string; size: number },
    userId?: string
  ): NoteAttachment | null {
    const conditions = ['id = ?']
    const params: string[] = [noteId]
    if (userId) {
      conditions.push('user_id = ?')
      params.push(userId)
    }

    const note = db.prepare(`SELECT id FROM notes WHERE ${conditions.join(' AND ')}`).get(...params)
    if (!note) return null

    const id = randomUUID()
    const createdAt = now()
    db.prepare(`
      INSERT INTO note_attachments (id, note_id, filename, mime_type, size, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, noteId, input.filename, input.mimeType, input.size, createdAt)

    return {
      id,
      noteId,
      filename: input.filename,
      mimeType: input.mimeType,
      size: input.size,
      createdAt,
      url: `/api/notes/${noteId}/attachments/${id}/file`
    }
  }

  function getAttachment(noteId: string, attachmentId: string, userId?: string): NoteAttachment | null {
    const conditions = ['a.id = ?', 'a.note_id = ?']
    const params: string[] = [attachmentId, noteId]
    if (userId) {
      conditions.push('n.user_id = ?')
      params.push(userId)
    }

    const row = db.prepare(`
      SELECT ${ATTACHMENT_COLUMNS}
      FROM note_attachments a
      JOIN notes n ON n.id = a.note_id
      WHERE ${conditions.join(' AND ')}
    `).get(...params) as Row | undefined

    return row ? toNoteAttachment(row) : null
  }

  function deleteAttachment(noteId: string, attachmentId: string, userId?: string): NoteAttachment | null {
    const attachment = getAttachment(noteId, attachmentId, userId)
    if (!attachment) return null

    db.prepare('DELETE FROM note_attachments WHERE id = ? AND note_id = ?').run(attachmentId, noteId)
    return attachment
  }

  function addLink(sourceId: string, targetId: string, userId?: string): boolean {
    if (!sourceId || !targetId || sourceId === targetId) return false

    const conditions = ['id IN (?, ?)']
    const params: unknown[] = [sourceId, targetId]
    if (userId) {
      conditions.push('user_id = ?')
      params.push(userId)
    }

    const countRow = db.prepare(`SELECT COUNT(*) AS count FROM notes WHERE ${conditions.join(' AND ')}`).get(...params) as Row
    if (Number(countRow.count) !== 2) return false

    const result = db.prepare(`
      INSERT OR IGNORE INTO links (source_id, target_id, created_at)
      VALUES (?, ?, ?)
    `).run(sourceId, targetId, now())
    return Number(result.changes) > 0
  }

  function removeLink(sourceId: string, targetId: string, userId?: string): boolean {
    if (userId) {
      const owned = db.prepare('SELECT 1 FROM notes WHERE id = ? AND user_id = ?').get(sourceId, userId)
      if (!owned) return false
    }
    const result = db.prepare('DELETE FROM links WHERE source_id = ? AND target_id = ?').run(sourceId, targetId)
    return Number(result.changes) > 0
  }

  function listTags(userId?: string): TagCount[] {
    const where = userId ? 'WHERE n.user_id = ?' : ''
    const params = userId ? [userId] : []
    const rows = db.prepare(`
      SELECT t.name, COUNT(nt.note_id) AS count
      FROM tags t
      JOIN note_tags nt ON nt.tag_id = t.id
      JOIN notes n ON n.id = nt.note_id
      ${where}
      GROUP BY t.id
      HAVING count > 0
      ORDER BY count DESC, t.name COLLATE NOCASE ASC
    `).all(...params) as Row[]

    return rows.map(row => ({ name: asString(row.name), count: Number(row.count) }))
  }

  function getStats(userId?: string): Stats {
    const noteWhere = userId ? 'WHERE n.user_id = ?' : ''
    const noteParams = userId ? [userId] : []
    const assemblyWhere = userId ? 'WHERE a.user_id = ?' : ''

    const totalRow = db.prepare(`SELECT COUNT(*) AS count FROM notes n ${noteWhere}`).get(...noteParams) as Row
    const favoriteWhere = userId ? 'WHERE n.user_id = ? AND n.favorite = 1' : 'WHERE n.favorite = 1'
    const favoriteRow = db.prepare(`SELECT COUNT(*) AS count FROM notes n ${favoriteWhere}`).get(...noteParams) as Row
    const assemblyRow = db.prepare(`SELECT COUNT(*) AS count FROM assemblies a ${assemblyWhere}`).get(...noteParams) as Row
    const tagRow = db.prepare(`
      SELECT COUNT(DISTINCT nt.tag_id) AS count
      FROM note_tags nt
      JOIN notes n ON n.id = nt.note_id
      ${noteWhere}
    `).get(...noteParams) as Row
    const linkRow = db.prepare(`
      SELECT COUNT(*) AS count
      FROM links l
      JOIN notes n ON n.id = l.source_id
      ${noteWhere}
    `).get(...noteParams) as Row

    const byStatus = Object.fromEntries(NOTE_STATUSES.map(status => [status, 0])) as Record<NoteStatus, number>
    const statusRows = db.prepare(`SELECT status, COUNT(*) AS count FROM notes n ${noteWhere} GROUP BY status`).all(...noteParams) as Row[]
    for (const row of statusRows) {
      const status = asString(row.status) as NoteStatus
      if (status in byStatus) byStatus[status] = Number(row.count)
    }

    return {
      totalNotes: Number(totalRow.count ?? 0),
      byStatus,
      favorites: Number(favoriteRow.count ?? 0),
      assemblies: Number(assemblyRow.count ?? 0),
      tags: Number(tagRow.count ?? 0),
      links: Number(linkRow.count ?? 0)
    }
  }

  function getRandomNote(userId?: string): Note | null {
    const where = userId ? 'WHERE n.user_id = ?' : ''
    const params = userId ? [userId] : []
    const row = db.prepare(`
      SELECT ${NOTE_COLUMNS}
      FROM notes n
      ${where}
      ORDER BY RANDOM()
      LIMIT 1
    `).get(...params) as Row | undefined
    if (!row) return null
    const tags = tagsFor([asString(row.id)]).get(asString(row.id)) ?? []
    return toNote(row, tags)
  }

  function getAssemblyNotes(assemblyId: string, userId?: string): NoteSummary[] {
    const userCondition = userId ? 'AND n.user_id = ?' : ''
    const userParams = userId ? [userId] : []
    const rows = db.prepare(`
      SELECT ${SUMMARY_COLUMNS}
      FROM assembly_notes an
      JOIN notes n ON n.id = an.note_id
      WHERE an.assembly_id = ? ${userCondition}
      ORDER BY n.updated_at DESC
    `).all(assemblyId, ...userParams) as Row[]
    return getSummaries(rows)
  }

  function createAssembly(input: CreateAssemblyInput, userId = 'local'): Assembly {
    const title = assertTitle(input.title)
    const status = input.status ?? 'draft'
    assertAssemblyStatus(status)

    const id = randomUUID()
    const timestamp = now()

    transaction(() => {
      db.prepare(`
        INSERT INTO assemblies (id, user_id, title, summary, brief, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, userId, title, input.summary ?? '', input.brief ?? '', status, timestamp, timestamp)

      const insert = db.prepare('INSERT OR IGNORE INTO assembly_notes (assembly_id, note_id) VALUES (?, ?)')
      for (const noteId of input.noteIds ?? []) {
        const exists = db.prepare('SELECT 1 FROM notes WHERE id = ? AND user_id = ?').get(noteId, userId)
        if (exists) insert.run(id, noteId)
      }
    })

    return getAssembly(id, userId) as Assembly
  }

  function listAssemblies(userId?: string): AssemblySummary[] {
    const where = userId ? 'WHERE a.user_id = ?' : ''
    const params = userId ? [userId] : []
    const rows = db.prepare(`
      SELECT a.id, a.title, a.summary, a.status,
        a.created_at AS createdAt, a.updated_at AS updatedAt,
        (SELECT COUNT(*) FROM assembly_notes an WHERE an.assembly_id = a.id) AS noteCount
      FROM assemblies a
      ${where}
      ORDER BY a.updated_at DESC
    `).all(...params) as Row[]
    return rows.map(toAssemblySummary)
  }

  function getAssembly(id: string, userId?: string): Assembly | null {
    const conditions = ['a.id = ?']
    const params: unknown[] = [id]
    if (userId) {
      conditions.push('a.user_id = ?')
      params.push(userId)
    }

    const row = db.prepare(`
      SELECT a.id, a.title, a.summary, a.brief, a.status,
        a.created_at AS createdAt, a.updated_at AS updatedAt,
        (SELECT COUNT(*) FROM assembly_notes an WHERE an.assembly_id = a.id) AS noteCount
      FROM assemblies a
      WHERE ${conditions.join(' AND ')}
    `).get(...params) as Row | undefined
    if (!row) return null

    return {
      ...toAssemblySummary(row),
      brief: asString(row.brief),
      notes: getAssemblyNotes(id, userId)
    }
  }

  function updateAssembly(id: string, input: UpdateAssemblyInput, userId?: string): Assembly | null {
    const existingConditions = ['id = ?']
    const existingParams: unknown[] = [id]
    if (userId) {
      existingConditions.push('user_id = ?')
      existingParams.push(userId)
    }
    const existing = db.prepare(`SELECT id FROM assemblies WHERE ${existingConditions.join(' AND ')}`).get(...existingParams)
    if (!existing) return null

    const sets: string[] = []
    const params: unknown[] = []

    if (input.title !== undefined) {
      sets.push('title = ?')
      params.push(assertTitle(input.title))
    }
    if (input.summary !== undefined) {
      sets.push('summary = ?')
      params.push(input.summary)
    }
    if (input.brief !== undefined) {
      sets.push('brief = ?')
      params.push(input.brief)
    }
    if (input.status !== undefined) {
      assertAssemblyStatus(input.status)
      sets.push('status = ?')
      params.push(input.status)
    }

    if (sets.length) {
      sets.push('updated_at = ?')
      params.push(now())
      const where = userId ? 'WHERE id = ? AND user_id = ?' : 'WHERE id = ?'
      db.prepare(`UPDATE assemblies SET ${sets.join(', ')} ${where}`).run(...params, id, ...(userId ? [userId] : []))
    }

    return getAssembly(id, userId)
  }

  function deleteAssembly(id: string, userId?: string): boolean {
    const where = userId ? 'WHERE id = ? AND user_id = ?' : 'WHERE id = ?'
    const result = db.prepare(`DELETE FROM assemblies ${where}`).run(id, ...(userId ? [userId] : []))
    return Number(result.changes) > 0
  }

  function addNoteToAssembly(assemblyId: string, noteId: string, userId?: string): boolean {
    const assemblyConditions = ['id = ?']
    const assemblyParams: unknown[] = [assemblyId]
    const noteConditions = ['id = ?']
    const noteParams: unknown[] = [noteId]
    if (userId) {
      assemblyConditions.push('user_id = ?')
      assemblyParams.push(userId)
      noteConditions.push('user_id = ?')
      noteParams.push(userId)
    }

    const assembly = db.prepare(`SELECT 1 FROM assemblies WHERE ${assemblyConditions.join(' AND ')}`).get(...assemblyParams)
    const note = db.prepare(`SELECT 1 FROM notes WHERE ${noteConditions.join(' AND ')}`).get(...noteParams)
    if (!assembly || !note) return false

    const result = db.prepare('INSERT OR IGNORE INTO assembly_notes (assembly_id, note_id) VALUES (?, ?)').run(assemblyId, noteId)
    if (Number(result.changes) > 0) {
      db.prepare('UPDATE assemblies SET updated_at = ? WHERE id = ?').run(now(), assemblyId)
      return true
    }
    return false
  }

  function removeNoteFromAssembly(assemblyId: string, noteId: string, userId?: string): boolean {
    if (userId) {
      const owned = db.prepare('SELECT 1 FROM assemblies WHERE id = ? AND user_id = ?').get(assemblyId, userId)
      if (!owned) return false
    }

    const result = db.prepare('DELETE FROM assembly_notes WHERE assembly_id = ? AND note_id = ?').run(assemblyId, noteId)
    if (Number(result.changes) > 0) {
      db.prepare('UPDATE assemblies SET updated_at = ? WHERE id = ?').run(now(), assemblyId)
      return true
    }
    return false
  }

  function exportData(userId?: string): ExportPayload {
    if (userId) {
      return {
        exportedAt: now(),
        notes: db.prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY created_at ASC').all(userId) as unknown[],
        tags: db.prepare(`
          SELECT DISTINCT t.* FROM tags t
          JOIN note_tags nt ON nt.tag_id = t.id
          JOIN notes n ON n.id = nt.note_id
          WHERE n.user_id = ?
          ORDER BY t.name COLLATE NOCASE ASC
        `).all(userId) as unknown[],
        links: db.prepare(`
          SELECT l.* FROM links l
          JOIN notes n ON n.id = l.source_id
          WHERE n.user_id = ?
          ORDER BY l.created_at ASC
        `).all(userId) as unknown[],
        assemblies: db.prepare('SELECT * FROM assemblies WHERE user_id = ? ORDER BY created_at ASC').all(userId) as unknown[],
        noteTags: db.prepare(`
          SELECT nt.* FROM note_tags nt
          JOIN notes n ON n.id = nt.note_id
          WHERE n.user_id = ?
        `).all(userId) as unknown[],
        assemblyNotes: db.prepare(`
          SELECT an.* FROM assembly_notes an
          JOIN assemblies a ON a.id = an.assembly_id
          WHERE a.user_id = ?
        `).all(userId) as unknown[],
        attachments: db.prepare(`
          SELECT a.* FROM note_attachments a
          JOIN notes n ON n.id = a.note_id
          WHERE n.user_id = ?
          ORDER BY a.created_at ASC
        `).all(userId) as unknown[]
      }
    }

    return {
      exportedAt: now(),
      notes: db.prepare('SELECT * FROM notes ORDER BY created_at ASC').all() as unknown[],
      tags: db.prepare('SELECT * FROM tags ORDER BY name COLLATE NOCASE ASC').all() as unknown[],
      links: db.prepare('SELECT * FROM links ORDER BY created_at ASC').all() as unknown[],
      assemblies: db.prepare('SELECT * FROM assemblies ORDER BY created_at ASC').all() as unknown[],
      noteTags: db.prepare('SELECT * FROM note_tags').all() as unknown[],
      assemblyNotes: db.prepare('SELECT * FROM assembly_notes').all() as unknown[],
      attachments: db.prepare('SELECT * FROM note_attachments ORDER BY created_at ASC').all() as unknown[]
    }
  }

  return {
    upsertUser,
    getUser,
    createNote,
    listNotes,
    getNote,
    updateNote,
    deleteNote,
    addAttachment,
    getAttachment,
    deleteAttachment,
    addLink,
    removeLink,
    listTags,
    getStats,
    getRandomNote,
    createAssembly,
    listAssemblies,
    getAssembly,
    updateAssembly,
    deleteAssembly,
    addNoteToAssembly,
    removeNoteFromAssembly,
    exportData
  }
}

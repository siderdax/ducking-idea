import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate, type Repository } from '../server/utils/repository'

let repository: Repository | undefined

export function getAgentRepository(): Repository {
  if (repository) return repository

  const databasePath = resolve(process.env.DATABASE_PATH || './data/idea-note.db')
  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true })
  }

  const db = new DatabaseSync(databasePath)
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;')
  migrate(db)
  repository = createRepository(db)

  return repository
}

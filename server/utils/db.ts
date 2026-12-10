import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createRepository, migrate, type Repository } from './repository'

let repository: Repository | undefined

export function useRepository(): Repository {
  if (repository) return repository

  const config = useRuntimeConfig()
  const databasePath = resolve(config.databasePath as string)

  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true })
  }

  const db = new DatabaseSync(databasePath)
  db.exec('PRAGMA foreign_keys = ON')
  migrate(db)
  repository = createRepository(db)

  return repository
}
